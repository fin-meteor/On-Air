package com.senseaition.backend.orchestration.service.orchestrator;

import com.senseaition.backend.entity.*;
import com.senseaition.backend.manual.state.ManualJobStateStore;
import com.senseaition.backend.orchestration.dto.request.*;
import com.senseaition.backend.orchestration.dto.response.*;
import com.senseaition.backend.orchestration.mapper.ReviewMapper;
import com.senseaition.backend.orchestration.service.prosody.ProsodyService;
import com.senseaition.backend.orchestration.service.quality.QualityService;
import com.senseaition.backend.orchestration.service.review.ReviewService;
import com.senseaition.backend.orchestration.service.separation.SeparationService;
import com.senseaition.backend.orchestration.service.simiarity.SimilarityService;
import com.senseaition.backend.orchestration.service.stt.STTService;
import com.senseaition.backend.orchestration.service.translation.TranslationService;
import com.senseaition.backend.orchestration.service.tts.TTSService;
import com.senseaition.backend.repository.*;
import jakarta.annotation.PreDestroy;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.HeadObjectRequest;
import software.amazon.awssdk.services.s3.model.NoSuchKeyException;

import java.math.BigDecimal;
import java.util.*;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class OrchestratorService {

    @Value("${cloud.aws.s3.bucket}")
    private String bucketName;

    private final S3Client s3Client;
    private final ManualJobStateStore stateStore;

    private static final int MAX_S3_CHECK_RETRIES = 5;
    private static final long RETRY_DELAY_MS = 1000;
    private Integer cachedFeedbackCandidate = null;
    private Integer retryRound = 0;

    // S3 파일 존재 확인 유틸
    private void waitForS3ObjectAvailable(String key) {
        for (int i = 0; i < MAX_S3_CHECK_RETRIES; i++) {
            try {
                s3Client.headObject(HeadObjectRequest.builder()
                        .bucket(bucketName)
                        .key(key)
                        .build());
                System.out.println("[S3 READY] " + key);
                return; // 존재하면 바로 리턴
            } catch (NoSuchKeyException e) {
                System.out.println("[S3 WAIT] " + key + " 아직 없음 (" + (i + 1) + "/" + MAX_S3_CHECK_RETRIES + ")");
            } catch (Exception e) {
                System.out.println("[S3 ERROR] " + e.getMessage());
            }

            try {
                Thread.sleep(RETRY_DELAY_MS);
            } catch (InterruptedException ex) {
                Thread.currentThread().interrupt();
            }
        }
        throw new RuntimeException("[S3 TIMEOUT] 파일 확인 실패: " + key);
        }

    //repository
    private final TranscriptRepository transcriptRepository;
    private final ProjectRepository projectRepository;
    private final TranslationCandidateRepository translationCandidateRepository;
    private final S3FileRepository s3FileRepository;
    private final EvaluationRepository evaluationRepository;

    //Service
    private final SeparationService separationService;
    private final STTService sttService;
    private final TranslationService translationService;
    private final ProsodyService prosodyService;
    private final TTSService ttsService;
    private final SimilarityService similarityService;
    private final QualityService qualityService;
    private final ReviewService reviewService;

    private final ReviewMapper reviewMapper;

    // 병렬 처리용 ThreadPool
    private final ExecutorService executor = Executors.newFixedThreadPool(10);

    // 9. 최종본 선택 or 재번역 로직
    private static final int MAX_RETRY_COUNT = 3;

    public OrchestratorResponse orchestratorLogic(OrchestratorRequest orchestratorRequest) {

        String originalLanguage = orchestratorRequest.getOriginalLanguage();
        String targetLanguage = orchestratorRequest.getTargetLanguage();

        String userId = orchestratorRequest.getUserId().toString();

        stateStore.setState(userId,
                new ManualJobStateStore.JobState("processing", null));

        // 1. Separation 단계 수행 - OrchestratorRequest 활용
        SeparationResponse separationResult = separationService.separateAudio(
                SeparationRequest.builder()
                        .userId(orchestratorRequest.getUserId())
                        .projectId(orchestratorRequest.getProjectId())
                        .prefix(orchestratorRequest.getPrefix())
                        .key(orchestratorRequest.getKey())
                        .build()
        );

        String originalPrefix = separationResult.getUploadVocal().get(0).getFileType();
        String originalS3key = separationResult.getUploadVocal().get(0).getS3Key();
        waitForS3ObjectAvailable(originalS3key);

        // 2. STT 단계 수행(transcript_id DB 저장 포함) - separationResult 활용
        STTResponse sttResult = sttService.transcribeAudio(
                STTRequest.builder()
                        .userId(separationResult.getUserId())
                        .projectId(separationResult.getProjectId())
                        .prefix(originalPrefix)
                        .key(originalS3key)
                        .originLanguage(originalLanguage)
                        .build()
        );

        // 3. Translation & Prosody 병렬 실행
        //전처리(추후 수정 필요)
        final String originalLanguageProsody = normalizeLanguage(sttResult.getOriginLanguage());
        final String originalText = sttResult.getOriginText();

        TranslationRequest translationRequest = TranslationRequest.builder()
                .userId(sttResult.getUserId())
                .projectId(sttResult.getProjectId())
                .originText(sttResult.getOriginText())
                .translationLanguage(targetLanguage)
                .build();

        ProsodyRequest prosodyRequest = ProsodyRequest.builder()
                .userId(sttResult.getUserId())
                .projectId(sttResult.getProjectId())
                .prefix(originalPrefix) //prefix 뺄지 말지 결정 필요
                .key(originalS3key)
                .originText(originalText)
                .originLanguage(originalLanguageProsody)
                .build();

        CompletableFuture<TranslationResponse> translationFuture = CompletableFuture.supplyAsync(
                () -> translationService.translateText(translationRequest),
                executor
        );

        CompletableFuture<ProsodyResponse> prosodyFuture = CompletableFuture.supplyAsync(
                () -> prosodyService.analyzeProsody(prosodyRequest),
                executor
        );

        CompletableFuture.allOf(translationFuture, prosodyFuture).join();

        TranslationResponse translationResult = translationFuture.join();
        ProsodyResponse originalProsodyResult = prosodyFuture.join();

        if (translationResult.getOutputs() != null && translationResult.getOutputs().getResults() != null) {
            for (TranslationResponse.Result result : translationResult.getOutputs().getResults()) {
                log.info(" - Candidate {} | Model: {} | Status: {} | Translated Text: {}",
                        result.getTranslatedCandidateIndex(),
                        result.getModelName(),
                        result.getStatus(),
                        result.getTranslatedText());
            }
        } else {
            log.warn("No translation results found for user {} in project {}", sttResult.getUserId(), sttResult.getProjectId());
        }


        String originalProsodyS3key = originalProsodyResult.getS3Key();

        waitForS3ObjectAvailable(originalProsodyS3key);

        /*
        //translationAgent, prosodyAgent
        final String originalLanguageProsody = normalizeLanguage(sttResult.getOriginLanguage());
        final String originalText = sttResult.getOriginText();

        // Translation 요청 생성
        TranslationRequest translationRequest = TranslationRequest.builder()
                .userId(sttResult.getUserId())
                .projectId(sttResult.getProjectId())
                .originText(sttResult.getOriginText())
                .translationLanguage(targetLanguage)
                .build();

        // Prosody 요청 생성
        ProsodyRequest prosodyRequest = ProsodyRequest.builder()
                .userId(sttResult.getUserId())
                .projectId(sttResult.getProjectId())
                .prefix(originalPrefix)
                .key(originalS3key)
                .originText(originalText)
                .originLanguage(originalLanguageProsody)
                .build();

        //translation
        TranslationResponse translationResult = translationService.translateText(translationRequest);

        if (translationResult.getOutputs() != null &&
                translationResult.getOutputs().getResults() != null) {

            for (TranslationResponse.Result result : translationResult.getOutputs().getResults()) {
                log.info(" - Candidate {} | Model: {} | Status: {} | Translated Text: {}",
                        result.getTranslatedCandidateIndex(),
                        result.getModelName(),
                        result.getStatus(),
                        result.getTranslatedText());
            }
        } else {
            log.warn("No translation results found for user {} in project {}",
                    sttResult.getUserId(), sttResult.getProjectId());
        }

        //prosody
        ProsodyResponse originalProsodyResult = prosodyService.analyzeProsody(prosodyRequest);

        String originalProsodyS3key = originalProsodyResult.getS3Key();

        // S3 파일 확보 대기
        waitForS3ObjectAvailable(originalProsodyS3key);
        */
        // 4~5. TTS 호출 + 바로 더빙 Prosody 추출
        List<ProsodyResponse> allDubbingProsodyResponses = new ArrayList<>();
        List<TTSResponse> ttsResponses = new ArrayList<>();

        List<TranslationResponse.Result> translationCandidates = translationResult.getOutputs().getResults();

        //음성
        TTSRequest.S3Info vocalInfo = TTSRequest.S3Info.builder()
                .prefix(separationResult.getUploadVocal().get(0).getFileType())
                .key(separationResult.getUploadVocal().get(0).getS3Key())
                .build();
        //prosody
        TTSRequest.S3Info jsonInfo = TTSRequest.S3Info.builder()
                .prefix(originalProsodyResult.getFileType())
                .key(originalProsodyResult.getS3Key())
                .build();

        int dubbedIndex = 0;

        for (TranslationResponse.Result translatedCandidate : translationCandidates) {

            // dubbed_candidate_index 9번 반복
            for (int i = 0; i < 3 ; i++) {
                dubbedIndex++;

                // 1) TTS 생성
                TTSResponse ttsResult = ttsService.synthesize(
                        TTSRequest.builder()
                                .userId(originalProsodyResult.getUserId())
                                .projectId(originalProsodyResult.getProjectId())
                                .dubbedCandidateIndex(dubbedIndex)
                                .translatedCandidateIndex(translatedCandidate.getTranslatedCandidateIndex())
                                .translatedText(translatedCandidate.getTranslatedText())
                                .s3Vocal(List.of(vocalInfo))
                                .s3Json(List.of(jsonInfo))
                                .build(), retryRound
                );

                // 결과 리스트에 저장
                ttsResponses.add(ttsResult);

                // S3 객체 준비 대기
                waitForS3ObjectAvailable(ttsResult.getS3Key());

                // 더빙 Prosody 추출
                ProsodyResponse dubbingProsodyResult = prosodyService.analyzeProsody(
                        ProsodyRequest.builder()
                                .userId(ttsResult.getUserId())
                                .projectId(ttsResult.getProjectId())
                                .prefix(ttsResult.getFileType())
                                .key(ttsResult.getS3Key())
                                .originText(translatedCandidate.getTranslatedText())
                                .originLanguage(originalLanguageProsody)
                                .dubbedCandidateIndex(ttsResult.getDubbedCandidateIndex())
                                .build()
                );

                waitForS3ObjectAvailable(dubbingProsodyResult.getS3Key());
                allDubbingProsodyResponses.add(dubbingProsodyResult);
            }
        }


        // 6. Similarity 실행
        List <SimilarityResponse> similarityResponses = new ArrayList<>();

        for(ProsodyResponse response : allDubbingProsodyResponses) {
            //log
            if (response.getUserId() == null || response.getProjectId() == null
                    || response.getDubbedCandidateIndex() == null
                    || originalProsodyResult.getS3Key() == null
                    || response.getS3Key() == null) {
                log.error("SimilarityRequest 필수 값이 null 입니다. ");
            } else{
                log.info("SimilarityRequest 정상입니다.");
            }

            SimilarityResponse similarityResult = similarityService.evaluateSimilarity(
                    SimilarityRequest.builder()
                            .userId(response.getUserId())
                            .projectId(response.getProjectId())
                            .dubbedCandidateIndex(response.getDubbedCandidateIndex())
                            .originalProsodyKey(originalProsodyS3key)
                            .dubbingProsodyKey(response.getS3Key())
                            .build()
            );

            similarityResponses.add(similarityResult);
        }

        // 7. Quality 실행
        List <QualityResponse> qualityResponses = new ArrayList<>();

        for(TTSResponse response : ttsResponses){

            waitForS3ObjectAvailable(response.getS3Key());
            //log
            if (response.getUserId() == null || response.getProjectId() == null
                    || response.getDubbedCandidateIndex() == null
                    || response.getFileType() == null
                    || response.getS3Key() == null) {
                log.error("QualityRequest 필수 값이 null 입니다.");
            } else {
                log.info("QualityRequest 정상입니다.");
            }

            // 1. projectId로 transcript 찾기
            TranscriptEntity transcript = transcriptRepository
                    .findByProject_ProjectId(response.getProjectId())
                    .orElseThrow(() ->
                            new RuntimeException("Transcript not found for projectId: " + response.getProjectId())
                    );

            // 2. dubbedCandidateIndex → translatedCandidateIndex 변환
            int dubbedIdx = response.getDubbedCandidateIndex();
            int translatedCandidateIndex = ((dubbedIdx - 1) / 3) + 1;

            // 3. DB에서 transcriptId + translatedCandidateIndex 로 바로 검색
            TranslationCandidateEntity candidate = translationCandidateRepository
                    .findByTranscript_TranscriptIdAndCandidateIndex(
                            transcript.getTranscriptId(),
                            translatedCandidateIndex
                    )
                    .orElseThrow(() ->
                            new RuntimeException("TranslationCandidate not found for transcriptId="
                                    + transcript.getTranscriptId()
                                    + ", candidateIndex=" + translatedCandidateIndex)
                    );

            String translatedText = candidate.getTranslatedText();

            log.info("translatedText = {}", translatedText);

            QualityResponse qualityResult = qualityService.evaluateQuality(
                    QualityRequest.builder()
                            .userId(response.getUserId())
                            .projectId(response.getProjectId())
                            .dubbedCandidateIndex(response.getDubbedCandidateIndex())
                            .prefix(response.getFileType())
                            .key(response.getS3Key())
                            .translatedText(translatedText) //translated_text 넣기
                            .translatedLanguage(orchestratorRequest.getTargetLanguage())
                            .build()
            );

            qualityResponses.add(qualityResult);
        }


        // 8. Review 생성
        List <ReviewResponse> reviewResponse = new ArrayList<>();

        // SimilarityResponse를 Map으로 변환 (key = dubbedCandidateIndex)
        Map<Integer, SimilarityResponse> similarityMap = similarityResponses.stream()
                .collect(Collectors.toMap(SimilarityResponse::getDubbedCandidateIndex, sr -> sr));

        // QualityResponse를 Map으로 변환 (key = dubbedCandidateIndex)
        Map<Integer, QualityResponse> qualityMap = qualityResponses.stream()
                .collect(Collectors.toMap(QualityResponse::getDubbedCandidateIndex, qr -> qr));

        for (Integer dubbedCandidateIndex : similarityMap.keySet()) {
            SimilarityResponse sim = similarityMap.get(dubbedCandidateIndex);
            QualityResponse qual = qualityMap.get(dubbedCandidateIndex);

            if (sim == null || qual == null) continue; // 혹은 예외 처리

            // ========== Mapper 변환 ==========
            ReviewRequest.SimilarityData similarityData =
                    reviewMapper.toSimilarityData(sim.getSimilarityData());

            ReviewRequest.QualityData qualityData =
                    reviewMapper.toQualityData(qual.getQualityData());

            // ========== 로그 ==========
            log.info("== 생성된 ReviewRequest ==");
            log.info("userId={}", sim.getUserId());
            log.info("projectId={}", sim.getProjectId());
            log.info("dubbedCandidateIndex={}", dubbedCandidateIndex);
            log.info("similarityData={}", similarityData);
            log.info("qualityData={}", qualityData);

            // ========== ReviewRequest 생성 ==========
            ReviewRequest rRequest = ReviewRequest.builder()
                    .userId(sim.getUserId())
                    .projectId(sim.getProjectId())
                    .dubbedCandidateIndex(dubbedCandidateIndex)
                    .similarityData(similarityData)  // ★ 반드시 Mapper 결과로 넣어야 함
                    .qualityData(qualityData)        // ★ 반드시 Mapper 결과로 넣어야 함
                    .build();

            ReviewResponse review = reviewService.generateReview(rRequest);
            reviewResponse.add(review);
        }

        // ========== ReviewResponse 내용 로그 출력 ==========
        for (ReviewResponse review : reviewResponse) {
            log.info("== ReviewResponse 내용 ==");
            log.info("userId={}", review.getUserId());
            log.info("projectId={}", review.getProjectId());
            log.info("dubbedCandidateIndex={}", review.getDubbedCandidateIndex());

            ReviewResponse.ReviewData data = review.getReviewData();
            if (data != null) {
                log.info("isPass={}", data.isPass());
                log.info("similarityScore={}", data.getSimilarityScore());
                log.info("qualityScore={}", data.getQualityScore());
                log.info("mosScore={}", data.getMosScore());
                log.info("werScore={}", data.getWerScore());
                log.info("overallScore={}", data.getOverallScore());
                log.info("translationFeedback={}", data.getTranslationFeedback());
                log.info("prosodyFeedback={}", data.getProsodyFeedback());
                log.info("overallFeedback={}", data.getOverallFeedback());
            }
        }

        OrchestratorResponse finalResult =
                determineFinalOrchestrationResult(
                        reviewResponse,
                        separationResult,
                        originalProsodyResult,
                        originalLanguageProsody,
                        targetLanguage
                );

        stateStore.setState(userId,
                new ManualJobStateStore.JobState("completed", null));

        // 최종 OrchestratorResponse 생성
        return finalResult;
    }

    private String normalizeLanguage(String lang) {
        return switch (lang) {
            case "ko" -> "korean";
            case "en" -> "english";
            default -> lang;
        };
    }

    private OrchestratorResponse determineFinalOrchestrationResult(
            List<ReviewResponse> reviewResponses,
            SeparationResponse separationResult,
            ProsodyResponse originalProsodyResult,
            String originalLanguageProsody,
            String translationLanguage
    ) {

        //is_pass == true인 항목만 필터링
        List<ReviewResponse> passedCandidates = reviewResponses.stream()
                .filter(r -> r.getReviewData() != null && r.getReviewData().isPass())
                .toList();

        // 통과한 게 있다면, 그중 overall_score 가장 높은 후보 선택
        if (!passedCandidates.isEmpty()) {
            ReviewResponse best = passedCandidates.stream()
                    .max(Comparator.comparingDouble(r -> r.getReviewData().getOverallScore()))
                    .orElseThrow();

            System.out.println("[최종본 확정] DubbedCandidateIndex:  " + best.getDubbedCandidateIndex());

            // DB에서 Project 조회
            ProjectEntity project = projectRepository.findByProjectId(best.getProjectId())
                    .orElseThrow(() -> new RuntimeException("Project not found: " + best.getProjectId()));

            // DB에서 S3FileEntity 조회 (해당 dubbedCandidateIndex로)
            S3FileEntity finalFile = s3FileRepository.findByProjectAndCandidateIndex(project, best.getDubbedCandidateIndex())
                    .orElseThrow(() -> new RuntimeException("S3 file not found for candidate index: " + best.getDubbedCandidateIndex()));

            saveEvaluationResult(best.getProjectId(), best);

            // 최종 Response 구성
            return new OrchestratorResponse(
                    best.getUserId(),
                    best.getProjectId(),
                    finalFile.getDownloadUrl()
            );
        }

        retryRound++;

        // 모두 실패한 경우
        ReviewResponse bestFailed = reviewResponses.stream()
                .max(Comparator.comparingDouble(r -> r.getReviewData().getOverallScore()))
                .orElseThrow();

        System.out.println("[모두 실패] 최고 점수 후보 재시도: " + bestFailed.getDubbedCandidateIndex());

        // 재시도 제한 확인
        if (retryRound > MAX_RETRY_COUNT) {
            System.out.println("[재번역 최대 횟수 도달] 최종본으로 강제 선택");

            // DB에서 Project 조회
            ProjectEntity project = projectRepository.findByProjectId(bestFailed.getProjectId())
                    .orElseThrow(() -> new RuntimeException("Project not found: " + bestFailed.getProjectId()));

            // DB에서 S3FileEntity 조회 (해당 dubbedCandidateIndex로)
            List<S3FileEntity> files = s3FileRepository.findLatestByProjectAndCandidateIndex(
                    project, bestFailed.getDubbedCandidateIndex());

            if (files.isEmpty()) {
                throw new RuntimeException("S3 file not found for candidate index: " + bestFailed.getDubbedCandidateIndex());
            }

            // 최신 파일 선택 (generationRound 기준)
            S3FileEntity finalFile = files.get(0);

            saveEvaluationResult(bestFailed.getProjectId(), bestFailed);

            // 최종본으로 해당 S3 파일 지정
            return new OrchestratorResponse(
                    bestFailed.getUserId(),
                    bestFailed.getProjectId(),
                    finalFile.getDownloadUrl()
            );
        }


        // feedback 기반 재번역 요청(input 바꾸기)
        String translationFeedback = bestFailed.getReviewData().getTranslationFeedback();
        String prosodyFeedback = bestFailed.getReviewData().getProsodyFeedback();
        if (cachedFeedbackCandidate == null) {
            // 처음 재번역 시도일 때만 계산
            cachedFeedbackCandidate = ((bestFailed.getDubbedCandidateIndex() - 1) / 3) + 1;
        }
        // 이후 재번역부터는 계속 첫 계산값을 사용
        Integer feedbackCandidate = cachedFeedbackCandidate;

        Map<String, Object> feedbackMap = new HashMap<>();
        feedbackMap.put("candidate_id", feedbackCandidate);
        feedbackMap.put("instruction", translationFeedback);

        ProjectEntity project = projectRepository.findByProjectId(bestFailed.getProjectId())
                .orElseThrow(() -> new RuntimeException("Project not found: " + bestFailed.getProjectId()));

        TranscriptEntity transcript = transcriptRepository.findFirstByProject_ProjectIdOrderByTranscriptIdDesc(project.getProjectId())
                .orElseThrow(() -> new RuntimeException("Transcript not found for project: " + project.getProjectId()));

        String originText = transcript.getOriginText();

        TranslationResponse retranslated = translationService.translateText(
                TranslationRequest.builder()
                        .userId(bestFailed.getUserId())
                        .projectId(bestFailed.getProjectId())
                        .originText(originText) // 필요 시 수정
                        .translationLanguage(translationLanguage)
                        .translationFeedback(feedbackMap) // feedback 전달
                        .build()
        );


        // 재번역된 결과로 이후 파이프라인 재실행 (TTS → Similarity → Quality → Review)
        TTSAndEvaluationResponse ttsEval = runTTSAndEvaluation(bestFailed.getUserId(), bestFailed.getProjectId(), retranslated, separationResult, originalProsodyResult, prosodyFeedback, originalLanguageProsody);

        List<ReviewResponse> newReviewResponses = runReviewPipeline(bestFailed.getUserId(), bestFailed.getProjectId(), ttsEval.getTtsResponses(), ttsEval.getAllDubbingProsodyResponses(), originalProsodyResult, retranslated.getOutputs().getResults().get(0).getTranslatedText(), translationLanguage);

        // 재귀적으로 재시도
        return determineFinalOrchestrationResult(
                newReviewResponses,
                separationResult,
                originalProsodyResult,
                originalLanguageProsody,
                translationLanguage);
    }

    /**
     * 재번역 이후 TTS, Similarity, Quality, Review 전체 파이프라인 수행
     */
    private TTSAndEvaluationResponse runTTSAndEvaluation(
            UUID userId,
            UUID projectId,
            TranslationResponse translation,
            SeparationResponse separationResult,
            ProsodyResponse originalProsodyResult,
            String prosodyFeedback,
            String originalLanguageProsody) {
        // 여기에 TTS → Prosody → Similarity → Quality 호출 로직 재활용
        // 기존 orchestratorLogic의 4~8단계 일부 복사해 사용
        List<TTSResponse> ttsResponses = new ArrayList<>();
        List<ProsodyResponse> allDubbingProsodyResponses = new ArrayList<>();

        //원본 음성, prosody 가져오기(이 부분 추후에 수정 필요)
        String vocalPrefix = separationResult.getUploadVocal().get(0).getFileType();
        String vocalKey = separationResult.getUploadVocal().get(0).getS3Key();
        String prosodyPrefix = originalProsodyResult.getFileType();
        String prosodyKey = originalProsodyResult.getS3Key();

        // 재번역 결과는 단일 후보 (첫 번째 result)
        TranslationResponse.Result retranslatedResult = translation.getOutputs().getResults().get(0);

        // 원본 음성/Prosody 파일 정보 세팅
        TTSRequest.S3Info vocalInfo = TTSRequest.S3Info.builder()
                .prefix(vocalPrefix)
                .key(vocalKey)
                .build();

        TTSRequest.S3Info jsonInfo = TTSRequest.S3Info.builder()
                .prefix(prosodyPrefix)
                .key(prosodyKey)
                .build();

        // 동일 번역으로 TTS 3개 생성
        for (int i = 0; i < 3; i++) {
            TTSResponse ttsResult = ttsService.synthesize(
                    TTSRequest.builder()
                            .userId(userId)
                            .projectId(projectId)
                            .dubbedCandidateIndex(i + (10*(retryRound))) // 10~12
                            .translatedCandidateIndex(retranslatedResult.getTranslatedCandidateIndex())
                            .translatedText(retranslatedResult.getTranslatedText())
                            .s3Vocal(List.of(vocalInfo))
                            .s3Json(List.of(jsonInfo))
                            .prosodyFeedback(prosodyFeedback)
                            .build(), retryRound
            );

            ttsResponses.add(ttsResult);
            waitForS3ObjectAvailable(ttsResult.getS3Key());

            // 각 TTS 결과에 대해 Prosody 분석 수행
            ProsodyResponse dubbingProsodyResult = prosodyService.analyzeProsody(
                    ProsodyRequest.builder()
                            .userId(ttsResult.getUserId())
                            .projectId(ttsResult.getProjectId())
                            .prefix(ttsResult.getFileType())
                            .key(ttsResult.getS3Key())
                            .originText(retranslatedResult.getTranslatedText())
                            .originLanguage(originalLanguageProsody)
                            .dubbedCandidateIndex(ttsResult.getDubbedCandidateIndex())
                            .build()
            );

            waitForS3ObjectAvailable(dubbingProsodyResult.getS3Key());
            allDubbingProsodyResponses.add(dubbingProsodyResult);

        }

        return new TTSAndEvaluationResponse(ttsResponses, allDubbingProsodyResponses);
    }

    /**
     * 재번역 이후 Review 파이프라인 (Similarity → Quality → Review)
     * - TTS 3개 기준으로 평가 수행
     */
    private List<ReviewResponse> runReviewPipeline(
            UUID userId,
            UUID projectId,
            List<TTSResponse> ttsResponses,
            List<ProsodyResponse> dubbingProsodyResponses,
            ProsodyResponse originalProsodyResult,
            String retranslatedText,
            String translationLanguage) {

        List<SimilarityResponse> similarityResponses = new ArrayList<>();
        List<QualityResponse> qualityResponses = new ArrayList<>();
        List<ReviewResponse> reviewResponses = new ArrayList<>();

        // Similarity 평가
        for (ProsodyResponse prosody : dubbingProsodyResponses){

            SimilarityResponse similarity = similarityService.evaluateSimilarity(
                    SimilarityRequest.builder()
                            .userId(prosody.getUserId())
                            .projectId(prosody.getProjectId())
                            .dubbedCandidateIndex(prosody.getDubbedCandidateIndex())
                            .originalProsodyKey(originalProsodyResult.getS3Key())
                            .dubbingProsodyKey(prosody.getS3Key())
                            .build()
            );

            similarityResponses.add(similarity);
        }


        // Quality 평가
        for (TTSResponse tts : ttsResponses) {
            QualityResponse quality = qualityService.evaluateQuality(
                    QualityRequest.builder()
                            .userId(tts.getUserId())
                            .projectId(tts.getProjectId())
                            .dubbedCandidateIndex(tts.getDubbedCandidateIndex())
                            .prefix(tts.getFileType())
                            .key(tts.getS3Key())
                            .translatedText(retranslatedText)
                            .translatedLanguage(translationLanguage)
                            .build()
            );

            qualityResponses.add(quality);
        }

        // Review 생성
        for (int i = 0; i < ttsResponses.size(); i++) {
            TTSResponse tts = ttsResponses.get(i);
            SimilarityResponse sim = similarityResponses.get(i);
            QualityResponse qual = qualityResponses.get(i);

            // ⭐ Mapper 변환 적용
            ReviewRequest.SimilarityData similarityData =
                    reviewMapper.toSimilarityData(sim.getSimilarityData());

            ReviewRequest.QualityData qualityData =
                    reviewMapper.toQualityData(qual.getQualityData());

            // ⭐ 변환된 DTO를 ReviewRequest에 넣는다
            ReviewResponse review = reviewService.generateReview(
                    ReviewRequest.builder()
                            .userId(userId)
                            .projectId(projectId)
                            .dubbedCandidateIndex(tts.getDubbedCandidateIndex())
                            .similarityData(similarityData)
                            .qualityData(qualityData)
                            .build()
            );

            reviewResponses.add(review);
        }



        return reviewResponses;
    }

    private void saveEvaluationResult(UUID projectId, ReviewResponse reviewResponse) {
        if (reviewResponse == null || reviewResponse.getReviewData() == null) {
            System.out.println("[Evaluation] 저장할 리뷰 데이터가 없습니다.");
            return;
        }

        ProjectEntity project = projectRepository.findByProjectId(projectId)
                .orElseThrow(() -> new RuntimeException("Project not found: " + projectId));

        //DubbedCandidateIndex로 더빙 파일 찾기
        S3FileEntity s3File = s3FileRepository.findByProjectAndCandidateIndex(
                        project,
                        reviewResponse.getDubbedCandidateIndex()
                )
                .orElseThrow(() -> new RuntimeException("S3File not found for candidate index: "
                        + reviewResponse.getDubbedCandidateIndex()));

        //EvaluationEntity 생성 및 설정
        EvaluationEntity evaluation = new EvaluationEntity();
        evaluation.setProject(project);
        evaluation.setFile(s3File);
        evaluation.setMosScore(BigDecimal.valueOf(reviewResponse.getReviewData().getMosScore()));
        evaluation.setWerScore(BigDecimal.valueOf(reviewResponse.getReviewData().getWerScore()));
        evaluation.setTranslationScore(BigDecimal.valueOf(reviewResponse.getReviewData().getSimilarityScore()));
        evaluation.setOverallScore(String.valueOf(reviewResponse.getReviewData().getOverallScore()));
        evaluation.setProsodyMetrics("{}"); // 추가 수정 필요

        evaluationRepository.save(evaluation);

        System.out.println("[Evaluation] 더빙 파일 연동 평가 저장 완료 (projectId=" + projectId
                + ", fileId=" + s3File.getFileId() + ")");
    }


    @PreDestroy
    public void shutdownExecutor() {
        System.out.println("[OrchestratorService] ExecutorService shutting down...");
        executor.shutdown();
    }

}
