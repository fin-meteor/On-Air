package com.senseaition.backend.manual.service;

import com.senseaition.backend.entity.ProjectEntity;
import com.senseaition.backend.entity.UserEntity;
import com.senseaition.backend.manual.state.ManualJobStateStore;
import com.senseaition.backend.orchestration.dto.request.OrchestratorRequest;
import com.senseaition.backend.orchestration.service.orchestrator.OrchestratorService;
import com.senseaition.backend.repository.ProjectRepository;
import com.senseaition.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.CompletableFuture;

@Service
@RequiredArgsConstructor
@Slf4j
public class ManualProcessService {

    private final OrchestratorService orchestratorService;
    private final S3Client s3Client;
    private final UserRepository userRepository;
    private final ProjectRepository projectRepository;
    private final ManualJobStateStore stateStore;
    private static final String bucketName = "onair-s3-storage-2025";

    public ResponseEntity<Map<String, Object>> process(
            MultipartFile file,
            String originalLanguage,
            String targetLanguage,
            String title,
            String description,
            String projectType
    ) {
        try {
            if (file == null || file.isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of("success", false, "message", "파일 누락"));
            }

            // JWT에서 userId 복호화
            String userId = SecurityContextHolder.getContext().getAuthentication().getName();
            log.info("SecurityContext에서 가져온 userId: {}", userId);

            // UserEntity 조회
            UserEntity user = userRepository.findById(UUID.fromString(userId))
                    .orElseThrow(() -> new IllegalArgumentException("해당 유저를 찾을 수 없습니다."));

            ProjectEntity project = new ProjectEntity();
            project.setUser(user);
            project.setTitle(title);
            project.setDescription(description);
            project.setProjectType(projectType);
            project.setCreatedAt(LocalDateTime.now());
            project.setUpdatedAt(LocalDateTime.now());


            ProjectEntity savedProject = projectRepository.save(project);
            UUID projectId = savedProject.getProjectId();

            String prefix = "original";
            String key = String.format("%s/%s/original.wav", userId, projectId);
            String fullKey = prefix + "/" + key;

            PutObjectRequest putReq = PutObjectRequest.builder()
                    .bucket(bucketName)
                    .key(fullKey)
                    .contentType("audio/wav")
                    .build();

            s3Client.putObject(putReq, RequestBody.fromBytes(file.getBytes()));
            log.info("S3 업로드 완료: {}", fullKey);

            //비동기 작업 추가
            stateStore.setState(userId,
                    new ManualJobStateStore.JobState("processing", null));

            OrchestratorRequest orchestratorRequest = new OrchestratorRequest(
                    UUID.fromString(userId),
                    projectId,
                    prefix,
                    key,
                    originalLanguage,
                    targetLanguage
            );

            //orchestratorService.orchestratorLogic(orchestratorRequest);
            CompletableFuture.runAsync(() -> {
                try {
                    orchestratorService.orchestratorLogic(orchestratorRequest);
                } catch (Exception e) {
                    stateStore.setState(userId,
                            new ManualJobStateStore.JobState("error", e.getMessage()));
                }
            });

            return ResponseEntity.ok(Map.of(
                    "success", true,
                    "message", "프로젝트 생성 및 오케스트레이터 실행 완료",
                    "projectId", projectId
            ));

        } catch (Exception e) {
            log.error("ManualProcessService 실패: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError()
                    .body(Map.of("success", false, "message", "처리 중 오류 발생"));
        }
    }

    // 상태 조회 메서드
    public ResponseEntity<?> getStatus() {
        String userId = SecurityContextHolder.getContext().getAuthentication().getName();
        log.info("SecurityContext에서 가져온 userId: {}", userId);

        if (!stateStore.exists(userId)) {
            return ResponseEntity.status(404).body(Map.of("error", "현재 진행 중인 작업 없음"));
        }

        var state = stateStore.getState(userId);


        return ResponseEntity.ok(Map.of(
                "status", state.status(),
                "error", state.error() == null ? "" : state.error()
        ));
    }
}
