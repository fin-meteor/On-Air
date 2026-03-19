package com.senseaition.backend.result.service;

import com.senseaition.backend.entity.*;
import com.senseaition.backend.repository.*;
import com.senseaition.backend.result.dto.*;
import com.senseaition.backend.service.S3UrlService;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class ProjectResultsService {

    private final ProjectRepository projectRepository;
    private final EvaluationRepository evaluationRepository;
    private final TranscriptRepository transcriptRepository;
    private final TranslationCandidateRepository translationCandidateRepository;
    private final S3UrlService s3UrlService;

    // =========================================================================
    // 🔥 결과 조회 엔트리 포인트
    // =========================================================================
    public ProjectResultsResponse getResults(String projectIdStr) {
        try {
            UUID projectId = UUID.fromString(projectIdStr);

            ProjectEntity project = projectRepository.findById(projectId)
                    .orElseThrow(() -> new IllegalArgumentException("프로젝트를 찾을 수 없습니다."));

            String type = Optional.ofNullable(project.getProjectType())
                    .orElse("manual")
                    .toLowerCase();

            return switch (type) {
                case "manual" -> buildManualResult(project);
                case "custom" -> buildCustomResults(project);
                default -> ProjectResultsResponse.builder()
                        .success(false)
                        .data(null)
                        .build();
            };

        } catch (Exception e) {
            log.error("❌ 프로젝트 결과 조회 실패: {}", e.getMessage(), e);
            return ProjectResultsResponse.builder()
                    .success(false)
                    .data(null)
                    .build();
        }
    }

    // =========================================================================
    // 🔵 MANUAL 결과 (후보 1개)
    // =========================================================================
    private ProjectResultsResponse buildManualResult(ProjectEntity project) {

        EvaluationEntity eval = evaluationRepository
                .findTopByProject_ProjectIdOrderByEvaluationIdDesc(project.getProjectId())
                .orElse(null);

        if (eval == null) {
            log.warn("⚠️ Manual 평가 없음 (projectId={})", project.getProjectId());
            return ProjectResultsResponse.builder()
                    .success(false)
                    .data(null)
                    .build();
        }

        DubbingCandidateDto candidate = buildCandidate(eval, true);

        var payload = ProjectResultsResponse.DataPayload.builder()
                .projectId(project.getProjectId().toString())
                .projectName(project.getTitle())
                .projectType("manual")
                .completedAt(LocalDateTime.now().toString())
                .topRecommendation(candidate.getId())  // manual = 자기 자신
                .candidates(List.of(candidate))
                .customWorkflow(null)
                .build();

        return ProjectResultsResponse.builder()
                .success(true)
                .data(payload)
                .build();
    }

    // =========================================================================
    // 🔶 CUSTOM 결과 (후보 여러개)
    // =========================================================================
    private ProjectResultsResponse buildCustomResults(ProjectEntity project) {

        List<EvaluationEntity> evals = evaluationRepository
                .findByProject_ProjectIdOrderByEvaluationIdAsc(project.getProjectId());

        if (evals.isEmpty()) {
            log.warn("⚠️ Custom 평가 없음 (projectId={})", project.getProjectId());
            return ProjectResultsResponse.builder()
                    .success(false)
                    .data(null)
                    .build();
        }

        List<DubbingCandidateDto> candidates = evals.stream()
                .map(eval -> buildCandidate(eval, false))
                .collect(Collectors.toList());

        // 최상위 후보 선정 (overallScore 최대)
        DubbingCandidateDto best = candidates.stream()
                .max(Comparator.comparingInt(c -> c.getScores().getOverall()))
                .orElse(candidates.get(0));

        var payload = ProjectResultsResponse.DataPayload.builder()
                .projectId(project.getProjectId().toString())
                .projectName(project.getTitle())
                .projectType("custom")
                .completedAt(LocalDateTime.now().toString())
                .topRecommendation(best.getId())
                .candidates(candidates)
                .customWorkflow(null)
                .build();

        return ProjectResultsResponse.builder()
                .success(true)
                .data(payload)
                .build();
    }

    // =========================================================================
    // 🔷 후보 생성 공통 로직
    // =========================================================================
    private DubbingCandidateDto buildCandidate(EvaluationEntity eval, boolean isManual) {

        String audioUrl = generateAudioUrl(eval);

        // ---------- WER 변환 추가 ---------
        int werPercent = 0;
        try {
            if (eval.getWerScore() != null) {
                double raw = Double.parseDouble(eval.getWerScore().toString());
                werPercent = (int) Math.round(raw * 100);  // WER 0~1 → 0~100%
            }
        } catch (Exception ignored) {
        }

        ScoreDto scores = new ScoreDto(
                safeToInt(eval.getOverallScore()),
                safeToInt(eval.getTranslationScore()),
                safeToDouble(eval.getMosScore()),
                werPercent
        );

        // 핵심: 스크립트 추출
        String script = extractScript(eval);

        return DubbingCandidateDto.builder()
                .id(eval.getEvaluationId().toString())
                .fileId(eval.getFile().getFileId().toString())
                .name(isManual ? "최종 결과" :
                        "후보 " + eval.getEvaluationId().toString().substring(0, 6))
                .audioUrl(audioUrl)
                .script(script)
                .timestamps(List.of())
                .scores(scores)
                .aiReview("")
                .build();
    }

    // =========================================================================
    // 🔥 스크립트 추출 로직
    // =========================================================================
    private String extractScript(EvaluationEntity eval) {
        try {
            S3FileEntity file = eval.getFile();
            if (file == null || file.getS3Key() == null) return "";

            // 파일명 추출: 1_1.wav → ["1","1.wav"]
            String[] parts = file.getS3Key().split("/");
            String filename = parts[parts.length - 1];

            String[] fileTokens = filename.split("_");
            if (fileTokens.length < 2) {
                throw new IllegalArgumentException("파일명 형식 오류: " + filename);
            }

            String indexPart = fileTokens[fileTokens.length - 1]; // "1.wav"

            String[] indexTokens = indexPart.split("\\.");
            if (indexTokens.length < 2) {
                throw new IllegalArgumentException("확장자 누락 또는 분리 실패: " + filename);
            }

            int candidateIndex = Integer.parseInt(indexTokens[0]);

            // Transcript 조회
            Optional<TranscriptEntity> transcriptOpt =
                    transcriptRepository.findByProject_ProjectId(eval.getProject().getProjectId());

            if (transcriptOpt.isEmpty()) return "";

            TranscriptEntity transcript = transcriptOpt.get();

            // TranslationCandidate 조회
            Optional<TranslationCandidateEntity> tcOpt =
                    translationCandidateRepository
                            .findByTranscript_TranscriptIdAndCandidateIndex(
                                    transcript.getTranscriptId(),
                                    candidateIndex
                            );

            return tcOpt.map(translationCandidateEntity -> Optional.ofNullable(translationCandidateEntity.getTranslatedText()).orElse("")).orElse("");

        } catch (Exception e) {
            log.error("❌ 스크립트 추출 실패: {}", e.getMessage());
            return "";
        }
    }

    // =========================================================================
    // Presigned URL 생성
    // =========================================================================
    private String generateAudioUrl(EvaluationEntity eval) {
        S3FileEntity file = eval.getFile();
        if (file == null || file.getS3Key() == null) return "";
        return s3UrlService.generatePresignedUrl(file.getS3Key());
    }

    // =========================================================================
    // 안전 변환
    // =========================================================================
    private int safeToInt(Object v) {
        try {
            if (v == null) return 0;

            String s = v.toString()
                    .replace("[", "")
                    .replace("]", "")
                    .replace("%", "")
                    .trim();

            if (s.isEmpty()) return 0;

            double d = Double.parseDouble(s);
            return (int) Math.round(d);

        } catch (Exception e) {
            return 0;
        }
    }

    private double safeToDouble(Object v) {
        try { return v == null ? 0.0 : Double.parseDouble(v.toString()); }
        catch (Exception e) { return 0.0; }
    }
}
