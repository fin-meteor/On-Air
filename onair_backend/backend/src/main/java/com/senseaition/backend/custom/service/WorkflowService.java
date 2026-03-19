package com.senseaition.backend.custom.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.senseaition.backend.custom.dto.WorkflowExecuteRequest;
import com.senseaition.backend.custom.dto.WorkflowExecuteResponse;
import com.senseaition.backend.custom.dto.WorkflowSaveRequest;
import com.senseaition.backend.entity.ProjectEntity;
import com.senseaition.backend.entity.UserEntity;
import com.senseaition.backend.entity.WorkflowEntity;
import com.senseaition.backend.orchestration.dto.response.SimilarityResponse;
import com.senseaition.backend.orchestration.dto.response.TranslationResponse;
import com.senseaition.backend.orchestration.service.orchestrator.OrchestratorCustomService;
import com.senseaition.backend.orchestration.service.separation.SeparationService;
import com.senseaition.backend.repository.ProjectRepository;
import com.senseaition.backend.repository.UserRepository;
import com.senseaition.backend.repository.WorkflowRepository;
import com.senseaition.backend.service.S3UploaderService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.util.*;

@Service
@RequiredArgsConstructor
@Slf4j
public class WorkflowService {

    private final UserRepository userRepository;
    private final ProjectRepository projectRepository;
    private final WorkflowRepository workflowRepository;

    private final S3UploaderService s3UploaderService;
    private final OrchestratorCustomService orchestratorCustomService;

    @SuppressWarnings("unchecked")
    private Map<String, Object> safeMap(Object obj) {
        if (obj instanceof Map<?, ?> map) {
            return (Map<String, Object>) map;
        }
        return null;
    }

    @SuppressWarnings("unchecked")
    private List<Map<String, Object>> safeListOfMap(Object obj) {
        if (obj instanceof List<?> list) {
            List<Map<String, Object>> result = new ArrayList<>();
            for (Object item : list) {
                if (item instanceof Map<?, ?> m) {
                    result.add((Map<String, Object>) m);
                }
            }
            return result;
        }
        return null;
    }


    public WorkflowExecuteResponse execute(WorkflowExecuteRequest req, String userIdStr, MultipartFile file) {

        try {
            ObjectMapper mapper = new ObjectMapper();
            String reqJson = mapper.writeValueAsString(req);
            log.info("[WorkflowExecuteRequest] {}", reqJson);
        } catch (Exception e) {
            log.error("WorkflowExecuteRequest 로깅 중 에러", e);
        }

        // userId 복호화
        UUID userId = UUID.fromString(userIdStr);

        UserEntity user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("유저를 찾을 수 없습니다. userId = " + userId));

        UUID projectId;
        ProjectEntity project;

        // ============================================================
        // 🔥 1) projectId 없으면 → 새 프로젝트 생성
        // ============================================================
        if (req.getProjectId() == null || req.getProjectId().isBlank()) {

            project = new ProjectEntity();
            project.setUser(user);
            project.setTitle(req.getTitle());
            project.setDescription(req.getDescription());
            project.setProjectType(req.getProjectType());
            project.setCreatedAt(LocalDateTime.now());
            project.setUpdatedAt(LocalDateTime.now());

            projectRepository.save(project);
            projectId = project.getProjectId();

            log.info("[EXECUTE] 새 프로젝트 생성됨 = {}", projectId);

        } else {
            // ============================================================
            // 🔥 2) 기존 projectId 존재 → 기존 workflow 삭제 후 재저장
            // ============================================================

            projectId = UUID.fromString(req.getProjectId());
            project = projectRepository.findById(projectId)
                    .orElseThrow(() -> new IllegalArgumentException("프로젝트를 찾을 수 없습니다. projectId = " + projectId));

            // 권한 체크
            if (!project.getUser().getUserId().equals(userId)) {
                throw new IllegalArgumentException("프로젝트 수정 권한 없음");
            }

            // 제목/설명/타입 갱신
            project.setTitle(req.getTitle());
            project.setDescription(req.getDescription());
            project.setProjectType(req.getProjectType());
            project.setUpdatedAt(LocalDateTime.now());
            projectRepository.save(project);

            // 기존 워크플로우 모두 삭제
            workflowRepository.deleteByProjectId(projectId);

            log.info("[EXECUTE] 기존 workflow 삭제 후 재작성 projectId = {}", projectId);
        }

        // ============================================================
        // 🔥 3) 파일 S3 업로드
        // ============================================================

        String prefix = "original";
        String key = userId + "/" + projectId + "/" + file.getOriginalFilename();
        String lastKey = prefix + "/" + key;

        s3UploaderService.uploadFile(lastKey, file, file.getContentType());

        // ============================================================
        // 🔥 4) 새로운 workflow 저장
        // ============================================================
        saveNodes(req.getNodes(), projectId);
        updateTargetsFromEdges(req.getEdges(), projectId);

        // ============================================================
        // 🔥 5) Flow & 첫 요청 구성
        // ============================================================

        List<String> flowSteps = buildFlowFromNodesAndEdges(req.getNodes(), req.getEdges());
        Map<String, Object> firstRequest = buildFirstRequest(project, req.getNodes(), req.getEdges(), prefix, key);

        log.info("최종 flow: {}", flowSteps);
        log.info("최종 request: {}", firstRequest);

        // ============================================================
        // 🔥 6) Orchestrator 실행
        // ============================================================

        Object orchestratorResult = orchestratorCustomService.runOrchestrator(
                userId,
                projectId,
                flowSteps,
                firstRequest
        );

        log.info("[EXECUTE] 오케스트레이터 실행 완료 result = {}", orchestratorResult);

        // ============================================================
        // 🔥 7) 번역 결과 추출
        // ============================================================

        String translationSummary = null;

        if (orchestratorResult instanceof TranslationResponse translationResponse) {

            if (translationResponse.getOutputs() != null &&
                    translationResponse.getOutputs().getResults() != null) {

                List<TranslationResponse.Result> results =
                        translationResponse.getOutputs().getResults();

                StringBuilder sb = new StringBuilder();

                for (int i = 0; i < results.size(); i++) {
                    TranslationResponse.Result r = results.get(i);

                    sb.append(i + 1)
                            .append(". ")
                            .append(r.getPromptInfo())
                            .append(": ")
                            .append(r.getTranslatedText())
                            .append("\n");
                }

                translationSummary = sb.toString().trim();
            }
        }

        // ============================================================
        // 🔥 8) 응답 반환
        // ============================================================

        return WorkflowExecuteResponse.builder()
                .success(true)
                .project_id(projectId.toString())
                .status("running")
                .message("워크플로우 실행이 시작되었습니다.")
                .translationText(translationSummary)
                .build();
    }

    public String saveWorkflow(WorkflowSaveRequest req, String userIdStr) {

        UUID userId = UUID.fromString(userIdStr);

        UUID projectId;

        // 1) projectId 없으면 새 프로젝트 생성
        if (req.getProjectId() == null || req.getProjectId().isBlank()) {

            UserEntity user = userRepository.findById(userId)
                    .orElseThrow(() -> new IllegalArgumentException("유저 없음"));

            ProjectEntity project = new ProjectEntity();
            project.setUser(user);
            project.setTitle(req.getTitle());
            project.setDescription(req.getDescription());
            project.setProjectType(req.getProjectType());
            project.setCreatedAt(LocalDateTime.now());
            project.setUpdatedAt(LocalDateTime.now());

            projectRepository.save(project);
            projectId = project.getProjectId();

            log.info("[SAVE] 새 프로젝트 생성됨: {}", projectId);

        } else {

            // 2) 기존 projectId 있을 경우
            projectId = UUID.fromString(req.getProjectId());

            ProjectEntity project = projectRepository.findById(projectId)
                    .orElseThrow(() -> new IllegalArgumentException("프로젝트 없음"));

            if (!project.getUser().getUserId().equals(userId)) {
                throw new IllegalArgumentException("프로젝트 수정 권한 없음");
            }

            // 타이틀/설명/타입 수정도 허용 (선택사항)
            project.setTitle(req.getTitle());
            project.setDescription(req.getDescription());
            project.setProjectType(req.getProjectType());
            project.setUpdatedAt(LocalDateTime.now());
            projectRepository.save(project);

            // 기존 workflow 삭제
            workflowRepository.deleteByProjectId(projectId);

            log.info("[SAVE] 기존 워크플로우 제거 후 재저장: {}", projectId);
        }

        // 3) 노드 저장
        saveNodes(req.getNodes(), projectId);

        // 4) 엣지 → target 저장 (검증 포함)
        updateTargetsFromEdges(req.getEdges(), projectId);

        return projectId.toString();
    }

    /**
     * 모든 노드를 먼저 저장
     */
    private void saveNodes(List<Map<String, Object>> nodes, UUID projectId) {
        if (nodes == null) return;

        for (Map<String, Object> node : nodes) {

            Map<String, Object> position = safeMap(node.get("position"));
            String posX = (position != null && position.get("x") != null) ? position.get("x").toString() : null;
            String posY = (position != null && position.get("y") != null) ? position.get("y").toString() : null;

            String nodeType = (String) node.get("type");
            if (nodeType == null) throw new IllegalArgumentException("노드 type 누락");
            String nodeId = (String) node.get("id");

            WorkflowEntity.WorkflowEntityBuilder builder = WorkflowEntity.builder()
                    .projectId(projectId)
                    .nodeId(nodeId)
                    .type(nodeType)
                    .positionX(posX)
                    .positionY(posY);

            // sticky-note 메모
            if ("sticky-note".equalsIgnoreCase(nodeType)) {
                Map<String, Object> dataMap = safeMap(node.get("data"));
                if (dataMap != null && dataMap.get("text") != null) {
                    builder.memo(dataMap.get("text").toString());
                }
            }

            workflowRepository.save(builder.build());
        }
    }

    private void updateTargetsFromEdges(List<Map<String, Object>> edges, UUID projectId) {

        if (edges == null || edges.isEmpty()) return;

        // === 1) DB에 저장된 노드 전체 조회 ===
        List<WorkflowEntity> existingNodes = workflowRepository.findAllByProjectId(projectId);

        // nodeId 체크용 Set
        Set<String> nodeIds = new HashSet<>();
        for (WorkflowEntity e : existingNodes) {
            nodeIds.add(e.getNodeId());
        }

        // === 2) 모든 edge 검증 및 저장 ===
        for (Map<String, Object> edge : edges) {
            String source = (String) edge.get("source");
            String target = (String) edge.get("target");

            // (A) source 노드 존재 여부 검증
            if (!nodeIds.contains(source)) {
                log.error("Edge 오류: source '{}' 노드가 존재하지 않습니다.", source);
                throw new IllegalArgumentException("유효하지 않은 edge: source 없음 → " + source);
            }

            // (B) target 노드 존재 여부 검증
            if (!nodeIds.contains(target)) {
                log.error("Edge 오류: target '{}' 노드가 존재하지 않습니다.", target);
                throw new IllegalArgumentException("유효하지 않은 edge: target 없음 → " + target);
            }

            // (C) 정상 처리 → source 노드의 target 업데이트
            workflowRepository.findByProjectIdAndNodeId(projectId, source)
                    .ifPresent(sourceNode -> {
                        sourceNode.setTarget(target);
                        workflowRepository.save(sourceNode);
                        log.info("Edge 저장 완료: {} -> {}", source, target);
                    });
        }
    }

    public List<String> buildFlowFromNodesAndEdges(List<Map<String, Object>> nodes, List<Map<String, Object>> edges) {

        Map<String, List<String>> graph = new HashMap<>();
        Map<String, Integer> inDegree = new HashMap<>();

        for (Map<String, Object> node : nodes) {
            String nodeId = (String) node.get("id");
            graph.put(nodeId, new ArrayList<>());
            inDegree.put(nodeId, 0);
        }

        for (Map<String, Object> edge : edges) {
            String source = (String) edge.get("source");
            String target = (String) edge.get("target");
            graph.get(source).add(target);
            inDegree.put(target, inDegree.get(target) + 1);
        }

        Queue<String> q = new LinkedList<>();
        for (String id : inDegree.keySet()) {
            if (inDegree.get(id) == 0) q.add(id);
        }

        List<String> sortedNodeIds = new ArrayList<>();
        while (!q.isEmpty()) {
            String current = q.poll();
            sortedNodeIds.add(current);

            for (String next : graph.get(current)) {
                inDegree.put(next, inDegree.get(next) - 1);
                if (inDegree.get(next) == 0) q.add(next);
            }
        }

        List<String> flow = new ArrayList<>();

        for (String nodeId : sortedNodeIds) {

            Map<String, Object> node = nodes.stream()
                    .filter(n -> nodeId.equals(n.get("id")))
                    .findFirst()
                    .orElse(null);

            if (node == null) continue;

            if ("sticky-note".equals(node.get("type"))) continue;

            Map<String, Object> data = safeMap(node.get("data"));
            if (data == null) continue;

            String agentType = (String) data.get("agentType");

            if ("audio_input".equals(agentType) ||
                    "text_output".equals(agentType) ||
                    "audio_output".equals(agentType)) {
                continue;
            }

            String step = mapAgentToStep(agentType);
            if (step != null) {
                flow.add(step);
            }
        }

        return flow;
    }

    private String mapAgentToStep(String agentType) {
        if (agentType == null) return null;

        return switch (agentType) {
            case "audio_input" -> "audio_input";
            case "seperate" -> "sep";
            case "stt" -> "stt";
            case "trans" -> "trans";
            case "tts-agent" -> "tts";
            case "prosody" -> "prosody";
            case "similarity" -> "similarity";
            case "quality" -> "quality";
            case "review" -> "review";
            default -> null;
        };
    }

    public Map<String, Object> buildFirstRequest(ProjectEntity projectEntity, List<Map<String, Object>> nodes,
                                                 List<Map<String, Object>> edges, String prefix, String key) {

        Map<String, Integer> inDegree = new HashMap<>();

        for (Map<String, Object> node : nodes) {
            String nodeId = (String) node.get("id");
            inDegree.put(nodeId, 0);
        }

        for (Map<String, Object> edge : edges) {
            String target = (String) edge.get("target");
            inDegree.put(target, inDegree.get(target) + 1);
        }

        Map<String, Object> startNode = null;

        for (Map<String, Object> node : nodes) {
            String nodeId = (String) node.get("id");

            if ("sticky-note".equals(node.get("type"))) continue;

            if (inDegree.get(nodeId) == 0) {
                startNode = node;
                break;
            }
        }

        if (startNode == null) {
            throw new RuntimeException("시작 노드를 찾을 수 없습니다.");
        }

        // 🔥 안전 캐스팅 적용
        Map<String, Object> data = safeMap(startNode.get("data"));
        if (data == null) throw new RuntimeException("startNode data 파싱 실패");

        Map<String, Object> config = safeMap(data.get("config"));
        if (config == null) config = new HashMap<>();

        String agentType = (String) data.get("agentType");

        Map<String, Object> firstReq = new HashMap<>();
        Map<String, Object> requestData = new HashMap<>();

        switch (agentType) {

            case "audio_input" -> {
                requestData.put("projectId", projectEntity.getProjectId());
                requestData.put("userId", projectEntity.getUser().getUserId());
                requestData.put("prefix", prefix);
                requestData.put("key", key);
            }

            case "seperate" -> {
                requestData.put("projectId", projectEntity.getProjectId());
                requestData.put("userId", projectEntity.getUser().getUserId());
                requestData.put("prefix", config.get("file"));
                requestData.put("key", config.get("file"));
            }

            case "stt" -> {
                requestData.put("projectId", projectEntity.getProjectId());
                requestData.put("userId", projectEntity.getUser().getUserId());
                requestData.put("prefix", config.get("file"));
                requestData.put("key", config.get("file"));
                requestData.put("originLanguage", config.get("sourceLanguage"));
            }

            case "trans" -> {
                requestData.put("projectId", projectEntity.getProjectId());
                requestData.put("userId", projectEntity.getUser().getUserId());
                requestData.put("originText", config.get("originText"));
                requestData.put("translationLanguage", config.get("targetLanguage"));
            }

            case "tts" -> {
                requestData.put("projectId", projectEntity.getProjectId());
                requestData.put("userId", projectEntity.getUser().getUserId());
                requestData.put("dubbedCandidateIndex", config.get("dubbedCandidateIndex"));
                requestData.put("translatedCandidateIndex", config.get("translatedCandidateIndex"));
                requestData.put("translatedText", config.get("translatedText"));

                List<Map<String, Object>> s3Vocal = safeListOfMap(config.get("s3_vocal"));
                if (s3Vocal != null) requestData.put("s3_vocal", s3Vocal);

                List<Map<String, Object>> s3Json = safeListOfMap(config.get("s3_json"));
                if (s3Json != null) requestData.put("s3_json", s3Json);
            }

            case "prosody" -> {
                requestData.put("projectId", projectEntity.getProjectId());
                requestData.put("userId", projectEntity.getUser().getUserId());
                requestData.put("originText", config.get("originText"));
                requestData.put("originLanguage", config.get("originLanguage"));
                requestData.put("prefix", config.get("file"));
                requestData.put("key", config.get("file"));
                requestData.put("dubbedCandidateIndex", config.get("dubbedCandidateIndex"));
            }

            case "similarity" -> {
                requestData.put("projectId", projectEntity.getProjectId());
                requestData.put("userId", projectEntity.getUser().getUserId());
                requestData.put("dubbedCandidateIndex", config.get("dubbedCandidateIndex"));
                requestData.put("originalProsodyKey", config.get("file"));
                requestData.put("dubbingProsodyKey", config.get("file"));
            }

            case "quality" -> {
                requestData.put("projectId", projectEntity.getProjectId());
                requestData.put("userId", projectEntity.getUser().getUserId());
                requestData.put("translatedText", config.get("translatedText"));
                requestData.put("translatedLanguage", config.get("translatedLanguage"));
                requestData.put("prefix", config.get("file"));
                requestData.put("key", config.get("file"));
            }

            case "review" -> {
                // 빈 request
            }

            default -> log.warn("지원하지 않는 agentType: {}", agentType);
        }

        firstReq.put("request", requestData);
        return firstReq;
    }

}