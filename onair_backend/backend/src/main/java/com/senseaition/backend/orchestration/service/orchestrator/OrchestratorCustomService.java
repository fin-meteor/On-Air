package com.senseaition.backend.orchestration.service.orchestrator;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.senseaition.backend.orchestration.mapper.ReviewMapper;
import com.senseaition.backend.orchestration.service.separation.SeparationService;

import com.senseaition.backend.orchestration.dto.request.*;
import com.senseaition.backend.orchestration.dto.response.*;

import com.senseaition.backend.orchestration.service.stt.STTService;
import com.senseaition.backend.orchestration.service.translation.TranslationService;
import com.senseaition.backend.orchestration.service.tts.TTSService;
import com.senseaition.backend.orchestration.service.prosody.ProsodyService;
import com.senseaition.backend.orchestration.service.quality.QualityService;
import com.senseaition.backend.orchestration.service.simiarity.SimilarityService;
import com.senseaition.backend.orchestration.service.review.ReviewService;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import org.springframework.stereotype.Service;

import java.util.*;

@Service
@Slf4j
@RequiredArgsConstructor
public class OrchestratorCustomService {

    private final SeparationService separationService;
    private final STTService sttService;
    private final TranslationService translationService;
    private final TTSService ttsService;
    private final ProsodyService prosodyService;
    private final SimilarityService similarityService;
    private final QualityService qualityService;
    private final ReviewService reviewService;

    private Integer retryRound = 0;

    public Object runOrchestrator(
            UUID userId,
            UUID projectId,
            List<String> flow, //실행 순서를 지정한 배열
            Map<String, Object> request   // 첫 번째 단계만 사용하는 request
    ) {

        if (request.containsKey("request")) {
            Object inner = request.get("request");
            if (inner instanceof Map<?,?> innerMap) {
                request = (Map<String, Object>) innerMap;
            }
        }

        // 단계 간 공유 데이터
        Map<String, Object> ctx = new HashMap<>();

        for (int i = 0; i < flow.size(); i++) {

            String step = flow.get(i);
            log.info("=== [FLOW] {} 단계 실행 ===", step);

            Object result = null;

            if (i == 0) {
                // 첫 번째 단계는 request 사용
                result = executeStepWithRequest(step, request, ctx, userId, projectId);
            } else {
                // 두 번째 이후는 이전 단계 결과(ctx)만 사용
                result = executeStep(step, ctx, userId, projectId);
            }

            ctx.put(step, result);
        }

        // 마지막 단계 결과 반환
        return ctx.get(flow.get(flow.size() - 1));
    }

    /**
     * 첫 단계 전용 - request 사용
     */
    private Object executeStepWithRequest(
            String step,
            Map<String, Object> req,
            Map<String, Object> ctx,
            UUID userId,
            UUID projectId
    ) {

        return switch (step) {
            case "sep"     -> runSep(req, ctx, userId, projectId);
            case "stt"     -> runStt(req, ctx, userId, projectId);
            case "trans"   -> runTrans(req, ctx, userId, projectId);
            case "tts"     -> runTts(req, ctx, userId, projectId);
            case "prosody" -> runProsody(req, ctx, userId, projectId);
//            case "eval"    -> runEval(req, ctx, userId, projectId);
            case "review"  -> runReview(req, ctx, userId, projectId);

            default -> throw new IllegalArgumentException("Unknown step: " + step);
        };
    }


    // 두 번째 이후
    private Object executeStep(
            String step,
            Map<String, Object> ctx,
            UUID userId,
            UUID projectId
    ) {

        return switch (step) {
            case "sep" -> runSepFromCtx(ctx, userId, projectId);
            case "stt" -> runSttFromCtx(ctx, userId, projectId);
            case "trans" -> runTransFromCtx(ctx, userId, projectId);
            case "tts" -> runTtsFromCtx(ctx, userId, projectId);
            case "prosody" -> runProsodyFromCtx(ctx, userId, projectId);
//            case "eval" -> runEvalFromCtx(ctx, userId, projectId);
            case "review" -> runReviewFromCtx(ctx, userId, projectId);

            default -> throw new IllegalArgumentException("Unknown step: " + step);
        };
    }

    // 단계별 실행 함수들
    // 첫 단계
    private SeparationResponse runSep(
            Map<String, Object> req,
            Map<String, Object> ctx,
            UUID userId,
            UUID projectId
    ) {

        String prefix = (String) req.get("prefix");
        String key = (String) req.get("key");

        if (prefix == null || key == null) {
            throw new IllegalArgumentException("[SEP] prefix or key missing in request");
        }

        SeparationRequest separationRequest = SeparationRequest.builder()
                .userId(userId)
                .projectId(projectId)
                .prefix(prefix)
                .key(key)
                .build();

        log.info("[FLOW:SEP] agent 호출 시작 prefix={}, key={}", prefix, key);

        SeparationResponse response = separationService.separateAudio(separationRequest);

        if (response.getUploadVocal() == null || response.getUploadVocal().isEmpty()) {
            throw new RuntimeException("[SEP] upload_vocal 결과가 비어 있음");
        }

        // ctx 저장
        ctx.put("sep", response);

        return response;
    }

    private STTResponse runStt(
            Map<String, Object> req,
            Map<String, Object> ctx,
            UUID userId,
            UUID projectId
    ) {

        String prefix = (String) req.get("prefix");
        String key = (String) req.get("key");
        String originLang = (String) req.get("origin_language");

        if (prefix == null || key == null) {
            throw new IllegalArgumentException("[STT] prefix or key missing in request");
        }

        STTRequest sttRequest = STTRequest.builder()
                .userId(userId)
                .projectId(projectId)
                .prefix(prefix)
                .key(key)
                .originLanguage(originLang)
                .build();

        log.info("[FLOW:STT] 첫 단계 기반 STT 실행");

        STTResponse response = sttService.transcribeAudio(sttRequest);
        ctx.put("stt", response);
        return response;
    }

    private TranslationResponse runTrans(
            Map<String, Object> req,
            Map<String, Object> ctx,
            UUID userId,
            UUID projectId
    ) {

        String originText = (String) req.get("origin_text");
        String targetLang = (String) req.get("translation_language");
        String feedbackInstance = (String) req.get("translation_feedback"); // optional

        if (originText == null || targetLang == null) {
            throw new IllegalArgumentException("[TRANS] origin_text or translation_language missing");
        }

        Map<String, Object> feedbackMap = null;

        if(feedbackInstance != null)
        {
            feedbackMap = new HashMap<>();
            feedbackMap.put("candidate", 1); //candidate는 시나리오에 따라 수정
            feedbackMap.put("instance", feedbackInstance);

        }

        TranslationRequest request = TranslationRequest.builder()
                .userId(userId)
                .projectId(projectId)
                .originText(originText)
                .translationLanguage(targetLang)
                .translationFeedback(feedbackMap)
                .build();

        log.info("[FLOW:TRANS] 첫 단계 Translation 실행");

        TranslationResponse response = translationService.translateText(request);

        ctx.put("trans", response);
        return response;
    }

    private TTSResponse runTts(
            Map<String, Object> req,
            Map<String, Object> ctx,
            UUID userId,
            UUID projectId
    ) {
        @SuppressWarnings("unchecked")
        List<Map<String,Object>> s3VocalRaw = (List<Map<String,Object>>) req.get("s3_vocal");

        @SuppressWarnings("unchecked")
        List<Map<String,Object>> s3JsonRaw = (List<Map<String,Object>>) req.get("s3_json");

        if (s3VocalRaw == null || s3VocalRaw.isEmpty()) {
            throw new IllegalArgumentException("[TTS] request.s3_vocal 값이 없습니다.");
        }
        if (s3JsonRaw == null || s3JsonRaw.isEmpty()) {
            throw new IllegalArgumentException("[TTS] request.s3_json 값이 없습니다.");
        }

        // List<Map> → List<S3Info>
        List<TTSRequest.S3Info> s3Vocal = s3VocalRaw.stream()
                .map(m -> TTSRequest.S3Info.builder()
                        .prefix((String) m.get("prefix"))
                        .key((String) m.get("key"))
                        .build())
                .toList();

        List<TTSRequest.S3Info> s3Json = s3JsonRaw.stream()
                .map(m -> TTSRequest.S3Info.builder()
                        .prefix((String) m.get("prefix"))
                        .key((String) m.get("key"))
                        .build())
                .toList();

        TTSRequest request = TTSRequest.builder()
                .userId(userId)
                .projectId(projectId)
                .dubbedCandidateIndex((Integer) req.get("dubbed_candidate_index"))
                .translatedCandidateIndex((Integer) req.get("translated_candidate_index"))
                .translatedText((String) req.get("translated_text"))
                .prosodyFeedback((String) req.get("prosody_feedback"))
                .s3Vocal(s3Vocal)
                .s3Json(s3Json)
                .build();

        log.info("[FLOW:TTS] 첫 단계 TTS 실행");

        TTSResponse response = ttsService.synthesize(request,retryRound);
        ctx.put("tts", response);
        return response;
    }

    private ProsodyResponse runProsody(
            Map<String, Object> req,
            Map<String, Object> ctx,
            UUID userId,
            UUID projectId
    ) {

        ProsodyRequest request = ProsodyRequest.builder()
                .userId(userId)
                .projectId(projectId)
                .prefix((String) req.get("prefix"))
                .key((String) req.get("key"))
                .originText((String) req.get("origin_text"))
                .originLanguage((String) req.get("origin_language"))
                .dubbedCandidateIndex(
                        req.containsKey("dubbed_candidate_index")
                                ? (Integer) req.get("dubbed_candidate_index")
                                : null
                )
                .build();

        log.info("[FLOW:PROSODY] 첫 단계 prosody 실행, key={}", request.getKey());

        ProsodyResponse response = prosodyService.analyzeProsody(request);

        ctx.put("prosody", response);
        return response;
    }

    private SimilarityResponse runSimilarity(
            Map<String, Object> req,
            Map<String, Object> ctx,
            UUID userId,
            UUID projectId
    ) {

        String originalKey = (String) req.get("original_s3_key");
        String dubbingKey  = (String) req.get("dubbing_s3_key");
        Integer dubIdx     = req.containsKey("dubbed_candidate_index")
                ? (Integer) req.get("dubbed_candidate_index")
                : 1;

        if (originalKey == null || dubbingKey == null) {
            throw new IllegalArgumentException("[SIMILARITY] original_s3_key 또는 dubbing_s3_key 가 없습니다.");
        }

        SimilarityRequest request = SimilarityRequest.builder()
                .userId(userId)
                .projectId(projectId)
                .dubbedCandidateIndex(dubIdx)
                .originalProsodyKey(originalKey)
                .dubbingProsodyKey(dubbingKey)
                .build();

        log.info("[FLOW:SIMILARITY] 첫 단계 similarity 실행");

        SimilarityResponse response = similarityService.evaluateSimilarity(request);

        ctx.put("similarity", response);
        return response;
    }

    private QualityResponse runQuality(
            Map<String, Object> req,
            Map<String, Object> ctx,
            UUID userId,
            UUID projectId
    ) {

        String prefix = (String) req.get("prefix");
        String key = (String) req.get("key");
        String text = (String) req.get("translated_text");
        String lang = (String) req.get("translated_language");
        Integer dubIdx = req.containsKey("dubbed_candidate_index")
                ? (Integer) req.get("dubbed_candidate_index")
                : 1;

        if (prefix == null || key == null) {
            throw new IllegalArgumentException("[QUALITY] prefix 또는 key 가 없습니다.");
        }

        QualityRequest request = QualityRequest.builder()
                .userId(userId)
                .projectId(projectId)
                .prefix(prefix)
                .key(key)
                .dubbedCandidateIndex(dubIdx)
                .translatedText(text)
                .translatedLanguage(lang)
                .build();

        log.info("[FLOW:QUALITY] 첫 단계 quality 실행");

        QualityResponse response = qualityService.evaluateQuality(request);

        ctx.put("quality", response);
        return response;
    }

    private ReviewResponse runReview(
            Map<String, Object> req,
            Map<String, Object> ctx,
            UUID userId,
            UUID projectId
    ) {

        Object simObj = req.get("similarity_data");
        Object qualObj = req.get("quality_data");
        Integer dubIdx = req.containsKey("dubbed_candidate_index")
                ? (Integer) req.get("dubbed_candidate_index")
                : 1;

        if (!(simObj instanceof SimilarityResponse.SimilarityData simData)) {
            throw new IllegalArgumentException("[REVIEW] similarity_data 형식 오류");
        }

        if (!(qualObj instanceof QualityResponse.QualityData qualData)) {
            throw new IllegalArgumentException("[REVIEW] quality_data 형식 오류");
        }

        ReviewRequest.SimilarityData mappedSimilarity =
                ReviewMapper.INSTANCE.toSimilarityData(simData);

        ReviewRequest.QualityData mappedQuality =
                ReviewMapper.INSTANCE.toQualityData(qualData);

        ReviewRequest request = ReviewRequest.builder()
                .userId(userId)
                .projectId(projectId)
                .dubbedCandidateIndex(dubIdx)
                .similarityData(mappedSimilarity)
                .qualityData(mappedQuality)
                .build();

        log.info("[FLOW:REVIEW] 첫 단계 review 실행");

        ReviewResponse response = reviewService.generateReview(request);

        ctx.put("review", response);
        return response;
    }


    // 두 번째 이후
    private SeparationResponse runSepFromCtx(
            Map<String, Object> ctx,
            UUID userId,
            UUID projectId
    ) {
        throw new IllegalStateException("[SEP] SEP 단계는 flow 첫 번째에서만 실행할 수 있습니다.");
    }

    private STTResponse runSttFromCtx(
            Map<String, Object> ctx,
            UUID userId,
            UUID projectId
    ) {

        // 반드시 sep가 먼저 실행되어 있어야 한다
        SeparationResponse sep = (SeparationResponse) ctx.get("sep");

        if (sep == null || sep.getUploadVocal() == null || sep.getUploadVocal().isEmpty()) {
            throw new IllegalStateException("[STT] SEP 결과가 없어 STT 실행 실패");
        }

        SeparationResponse.FileInfo vocal = sep.getUploadVocal().get(0);

        STTRequest sttRequest = STTRequest.builder()
                .userId(userId)
                .projectId(projectId)
                .prefix(vocal.getFileType())
                .key(vocal.getS3Key())
                .originLanguage("ko") // 기본값 or ctx에 저장된 값 사용 가능
                .build();

        ObjectMapper mapper = new ObjectMapper();
        try {
            log.info("[STT Request] {}", mapper.writeValueAsString(sttRequest));
        } catch (Exception e) {
            log.error("STTRequest 로그 변환 실패", e);
        }

        log.info("[FLOW:STT] SEP 기반 ctx 이용 STT 실행");

        STTResponse response = sttService.transcribeAudio(sttRequest);
        ctx.put("stt", response);
        return response;
    }

    private TranslationResponse runTransFromCtx(
            Map<String, Object> ctx,
            UUID userId,
            UUID projectId
    ) {

        STTResponse stt = (STTResponse) ctx.get("stt");
        if (stt == null) {
            throw new IllegalStateException("[TRANS] STT 결과가 없어 Translation 실행 불가");
        }

        // origin_text는 STT 결과
        String originText = stt.getOriginText();

        // 번역 언어는 ctx 또는 workflow config에서 올 수 있음
        // 우선 ctx.request 기반 Rule (필요하면 정교화)
        String targetLang = "en";       // 기본값
        String feedback = null;

        // ctx 안에 request_trans 설정이 있다면 override
        Object rawConfig = ctx.get("request_trans");

        Map<String, Object> feedbackMap = null;

        if (rawConfig instanceof Map<?, ?> map) {

            @SuppressWarnings("unchecked")
            Map<String, Object> config = (Map<String, Object>) map;

            if (config.get("translation_language") != null) {
                targetLang = config.get("translation_language").toString();
            }

            if (config.get("translation_feedback") != null) {
                feedback = config.get("translation_feedback").toString();
                feedbackMap = new HashMap<>();
                feedbackMap.put("candidate", 1); //candidate는 시나리오에 따라 수정
                feedbackMap.put("instance", feedback);
            }

        }

        TranslationRequest request = TranslationRequest.builder()
                .userId(stt.getUserId())
                .projectId(stt.getProjectId())
                .originText(originText)
                .translationLanguage(targetLang)
                .translationFeedback(feedbackMap)
                .build();

        log.info("[FLOW:TRANS] STT 기반 Translation 실행");

        TranslationResponse response = translationService.translateText(request);

        ctx.put("trans", response);
        return response;
    }

    private TTSResponse runTtsFromCtx(
            Map<String, Object> ctx,
            UUID userId,
            UUID projectId
    ) {
        //  1) SEP 결과에서 원본 음성 가져오기 
        SeparationResponse sep = (SeparationResponse) ctx.get("sep");
        if (sep == null) {
            throw new IllegalStateException("[TTS] SEP 결과가 없어 원본 음성 정보를 찾을 수 없습니다.");
        }

        SeparationResponse.FileInfo vocal = sep.getUploadVocal().get(0);

        TTSRequest.S3Info vocalInfo = TTSRequest.S3Info.builder()
                .prefix(vocal.getFileType())
                .key(vocal.getS3Key())
                .build();

        //  2) Prosody 결과에서 원본 prosody json 가져오기 
        ProsodyResponse prosody = (ProsodyResponse) ctx.get("prosody");
        if (prosody == null) {
            throw new IllegalStateException("[TTS] Prosody 결과가 없어 prosody json 정보를 찾을 수 없습니다.");
        }

        TTSRequest.S3Info jsonInfo = TTSRequest.S3Info.builder()
                .prefix(prosody.getFileType())
                .key(prosody.getS3Key())
                .build();

        //  3) Translation 결과에서 후보 텍스트 가져오기 
        TranslationResponse trans = (TranslationResponse) ctx.get("trans");
        if (trans == null) {
            throw new IllegalStateException("[TTS] Translation 결과가 없어 translated_text를 가져올 수 없습니다.");
        }

        TranslationResponse.Result candidate =
                trans.getOutputs().getResults().get(0);  // 기본 후보

        //  4) TTSRequest 생성 
        TTSRequest request = TTSRequest.builder()
                .userId(userId)
                .projectId(projectId)
                .dubbedCandidateIndex(1) // 기본값(필요하면 자동 증가 로직 넣기)
                .translatedCandidateIndex(candidate.getTranslatedCandidateIndex())
                .translatedText(candidate.getTranslatedText())
                .s3Vocal(List.of(vocalInfo))
                .s3Json(List.of(jsonInfo))
                .build();

        log.info("[FLOW:TTS] ctx 기반 TTS 실행");

        //  5) 호출 
        TTSResponse response = ttsService.synthesize(request,retryRound);

        ctx.put("tts", response);
        return response;
    }

    private ProsodyResponse runProsodyFromCtx(
            Map<String, Object> ctx,
            UUID userId,
            UUID projectId
    ) {

        // --------------------------
        // 1) TTS → Prosody (더빙본)
        // --------------------------
        TTSResponse tts = (TTSResponse) ctx.get("tts");

        if (tts != null) {
            log.info("[FLOW:PROSODY] TTS 결과 기반 prosody 실행 (더빙본)");

            ProsodyRequest request = ProsodyRequest.builder()
                    .userId(userId)
                    .projectId(projectId)
                    .prefix(tts.getFileType())
                    .key(tts.getS3Key())
                    .originText(null) // 더빙본 prosody는 텍스트 필요 없음
                    .originLanguage(null)
                    .dubbedCandidateIndex(tts.getDubbedCandidateIndex())
                    .build();

            ProsodyResponse response = prosodyService.analyzeProsody(request);

            ctx.put("prosody", response);
            return response;
        }

        // --------------------------
        // 2) SEP + STT → Prosody (원본 음성)
        // --------------------------
        SeparationResponse sep = (SeparationResponse) ctx.get("sep");
        STTResponse stt = (STTResponse) ctx.get("stt");

        if (sep == null || stt == null) {
            throw new IllegalStateException("[PROSODY] sep 또는 stt 결과가 없어 원본 prosody 분석을 수행할 수 없습니다.");
        }

        log.info("[FLOW:PROSODY] 원본 음성 기반 prosody 실행");

        // sep.upload_vocal[0] 사용
        SeparationResponse.FileInfo vocal = sep.getUploadVocal().get(0);

        ProsodyRequest request = ProsodyRequest.builder()
                .userId(userId)
                .projectId(projectId)
                .prefix(vocal.getFileType())
                .key(vocal.getS3Key())
                .originText(stt.getOriginText())
                .originLanguage(stt.getOriginLanguage())
                .build();

        ProsodyResponse response = prosodyService.analyzeProsody(request);

        ctx.put("prosody", response);
        return response;
    }

    private SimilarityResponse runSimilarityFromCtx(
            Map<String, Object> ctx,
            UUID userId,
            UUID projectId
    ) {
        // 더빙본 Prosody 가져오기
        ProsodyResponse dub = null;

        // 마지막 prosody가 더빙본인지 확인
        ProsodyResponse lastProsody = (ProsodyResponse) ctx.get("prosody");

        if (lastProsody != null && lastProsody.getDubbedCandidateIndex() != null) {
            dub = lastProsody;
        }

        if (dub == null) {
            throw new IllegalStateException("[SIMILARITY] 더빙본 prosody 를 찾을 수 없음");
        }

        // 원본 Prosody 가져오기
        ProsodyResponse origin = (ProsodyResponse) ctx.get("prosody_original");

        if (origin == null) {
            // 혹시 sep + stt 기반 original prosody 가 있다면
            ProsodyResponse maybeOrigin = (ProsodyResponse) ctx.get("prosody_first");
            if (maybeOrigin != null) {
                origin = maybeOrigin;
            }
        }

        if (origin == null) {
            throw new IllegalStateException("[SIMILARITY] 원본 prosody 를 찾을 수 없음");
        }

        // SimilarityRequest 생성
        SimilarityRequest request = SimilarityRequest.builder()
                .userId(userId)
                .projectId(projectId)
                .dubbedCandidateIndex(dub.getDubbedCandidateIndex())
                .originalProsodyKey(origin.getS3Key())
                .dubbingProsodyKey(dub.getS3Key())
                .build();

        log.info("[FLOW:SIMILARITY] ctx 기반 similarity 실행 (dub={}, origin={})",
                dub.getS3Key(), origin.getS3Key());

        SimilarityResponse response = similarityService.evaluateSimilarity(request);

        ctx.put("similarity", response);
        return response;
    }

    private QualityResponse runQualityFromCtx(
            Map<String, Object> ctx,
            UUID userId,
            UUID projectId
    ) {
        // TTS 결과 가져오기 (필수)
        TTSResponse tts = (TTSResponse) ctx.get("tts");

        if (tts == null) {
            throw new IllegalStateException("[QUALITY] TTS 결과가 없어 quality 실행 불가");
        }

        
        // 번역 결과 가져오기 (필수)
        TranslationResponse trans = (TranslationResponse) ctx.get("trans");

        if (trans == null || trans.getOutputs() == null) {
            throw new IllegalStateException("[QUALITY] Translation 결과가 없어 quality 실행 불가");
        }

        // 첫 번역 후보를 기본으로 사용
        TranslationResponse.Result translated =
                trans.getOutputs().getResults().get(0);
        
        // QualityRequest 조립
        QualityRequest request = QualityRequest.builder()
                .userId(userId)
                .projectId(projectId)
                .dubbedCandidateIndex(tts.getDubbedCandidateIndex())
                .prefix(tts.getFileType())
                .key(tts.getS3Key())
                .translatedText(translated.getTranslatedText())
                .translatedLanguage(trans.getOutputs().getTranslatedLanguage())
                .build();

        log.info("[FLOW:QUALITY] ctx 기반 Quality 실행 (dub={}, key={})",
                tts.getDubbedCandidateIndex(), tts.getS3Key());

        QualityResponse response = qualityService.evaluateQuality(request);

        // ctx 저장
        ctx.put("quality", response);
        return response;
    }

    private ReviewResponse runReviewFromCtx(
            Map<String, Object> ctx,
            UUID userId,
            UUID projectId
    ) {

        // similarity 결과
        SimilarityResponse sim = (SimilarityResponse) ctx.get("similarity");
        if (sim == null || sim.getSimilarityData() == null) {
            throw new IllegalStateException("[REVIEW] Similarity 결과가 없어 Review 불가");
        }

        // quality 결과
        QualityResponse qual = (QualityResponse) ctx.get("quality");
        if (qual == null || qual.getQualityData() == null) {
            throw new IllegalStateException("[REVIEW] Quality 결과가 없어 Review 불가");
        }

        Integer dubIdx = sim.getDubbedCandidateIndex();  // similarity 기준

        ReviewRequest.SimilarityData mappedSimilarity =
                ReviewMapper.INSTANCE.toSimilarityData(sim.getSimilarityData());

        ReviewRequest.QualityData mappedQuality =
                ReviewMapper.INSTANCE.toQualityData(qual.getQualityData());

        ReviewRequest request = ReviewRequest.builder()
                .userId(userId)
                .projectId(projectId)
                .dubbedCandidateIndex(dubIdx)
                .similarityData(mappedSimilarity)
                .qualityData(mappedQuality)
                .build();

        log.info("[FLOW:REVIEW] ctx 기반 review 실행 (dub={})", dubIdx);

        ReviewResponse response = reviewService.generateReview(request);

        ctx.put("review", response);
        return response;
    }


}
