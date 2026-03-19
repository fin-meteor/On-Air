package com.senseaition.backend.orchestration.service.translation;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.senseaition.backend.entity.ProjectEntity;
import com.senseaition.backend.entity.TranscriptEntity;
import com.senseaition.backend.entity.TranslationCandidateEntity;
import com.senseaition.backend.manual.state.ManualJobStateStore;
import com.senseaition.backend.orchestration.dto.request.TranslationRequest;
import com.senseaition.backend.orchestration.dto.response.TranslationResponse;
import com.senseaition.backend.repository.ProjectRepository;
import com.senseaition.backend.repository.TranscriptRepository;
import com.senseaition.backend.repository.TranslationCandidateRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.List;
import java.util.Objects;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional
public class TranslationService {

    private final RestTemplate restTemplate = new RestTemplate();
    private final TranscriptRepository transcriptRepository;
    private final ProjectRepository projectRepository;

    private static final String TRANSLATION_AGENT_URL = "http://gateway:8000/ai/translation";
    private final ManualJobStateStore stateStore;

    public TranslationResponse translateText(TranslationRequest request) {

        String userId = request.getUserId().toString();

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        try {
            ObjectMapper mapper = new ObjectMapper();
            mapper.setSerializationInclusion(JsonInclude.Include.NON_NULL);
            String json = mapper.writeValueAsString(request);
            log.info("TranslationRequest JSON: {}", json);
        } catch (Exception e) {
            stateStore.setState(userId,
                    new ManualJobStateStore.JobState("failed", null));
            log.error("Failed to serialize TranslationRequest", e);
        }

        HttpEntity<TranslationRequest> entity = new HttpEntity<>(request, headers);

        /*
        ResponseEntity<TranslationResponse> responseEntity = restTemplate
                .postForEntity(TRANSLATION_AGENT_URL, entity, TranslationResponse.class);

        if (responseEntity.getStatusCode() != HttpStatus.OK || responseEntity.getBody() == null) {
            stateStore.setState(userId,
                    new ManualJobStateStore.JobState("failed", null));
            throw new RuntimeException("Translation Agent 호출 실패");
        }
         */
        ResponseEntity<TranslationResponse> responseEntity;
        try {
            responseEntity = restTemplate.postForEntity(TRANSLATION_AGENT_URL, entity, TranslationResponse.class);
        } catch (Exception e) {
            log.error("Translation Agent 호출 중 예외 발생", e);
            stateStore.setState(userId, new ManualJobStateStore.JobState("failed", null));
            throw new RuntimeException("Translation Agent 호출 실패");
        }

        TranslationResponse translationResponse = responseEntity.getBody();

        // 기존 Transcript 존재 여부 확인 (없으면 새로 생성)
        ProjectEntity project = projectRepository.findByProjectId(request.getProjectId())
                .orElseThrow(() -> new RuntimeException("Project not found: " + request.getProjectId()));

        TranscriptEntity transcript = transcriptRepository.findByProject(project)
                .stream()
                .findFirst()
                .orElseThrow(() -> {
                    stateStore.setState(userId,
                            new ManualJobStateStore.JobState("failed", null));
                    return new RuntimeException("Transcript not found for project: " + project.getProjectId());
                });


        // 번역 결과를 TranscriptEntity에 저장
        transcript.setTranslationLanguage(Objects.requireNonNull(translationResponse).getOutputs().getTranslatedLanguage());

        // 후보 번역 처리
        List<TranslationResponse.Result> results = translationResponse.getOutputs().getResults();
        for (TranslationResponse.Result result : results) {
            Integer candidateIndex = result.getTranslatedCandidateIndex();

            TranslationCandidateEntity candidate = transcript.getTranslationCandidates()
                    .stream()
                    .filter(c -> c.getCandidateIndex().equals(candidateIndex))
                    .findFirst()
                    .orElseGet(() -> {
                        TranslationCandidateEntity newCandidate = new TranslationCandidateEntity();
                        newCandidate.setTranscript(transcript);
                        newCandidate.setCandidateIndex(candidateIndex);
                        return newCandidate;
                    });

            candidate.setModelName(result.getModelName());
            candidate.setTranslatedText(result.getTranslatedText());

            if (!transcript.getTranslationCandidates().contains(candidate)) {
                transcript.getTranslationCandidates().add(candidate);
            }
        }

        // 트랜잭션 내에서 저장
        transcriptRepository.save(transcript);

        return translationResponse;
    }
}
