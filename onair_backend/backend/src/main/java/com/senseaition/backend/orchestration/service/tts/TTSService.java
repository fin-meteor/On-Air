package com.senseaition.backend.orchestration.service.tts;

import com.senseaition.backend.entity.FileType;
import com.senseaition.backend.entity.ProjectEntity;
import com.senseaition.backend.entity.S3FileEntity;
import com.senseaition.backend.manual.state.ManualJobStateStore;
import com.senseaition.backend.orchestration.dto.request.TTSRequest;
import com.senseaition.backend.orchestration.dto.response.TTSResponse;
import com.senseaition.backend.repository.ProjectRepository;
import com.senseaition.backend.repository.S3FileRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

@Slf4j
@Service
@RequiredArgsConstructor
public class TTSService {

    private final RestTemplate restTemplate = new RestTemplate();
    private static final String TTS_AGENT_URL = "http://gateway:8000/ai/tts"; // 실제 TTS FastAPI URL

    private final S3FileRepository s3FileRepository;
    private final ProjectRepository projectRepository;
    private final ManualJobStateStore stateStore;

    public TTSResponse synthesize(TTSRequest request, int retryRound) {

        String userId = request.getUserId().toString();

        // HTTP Header 설정
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        // Request Body와 Header를 묶어 HttpEntity 생성
        HttpEntity<TTSRequest> entity = new HttpEntity<>(request, headers);

        // FastAPI TTS Agent 호출
        ResponseEntity<TTSResponse> responseEntity =
                restTemplate.postForEntity(TTS_AGENT_URL, entity, TTSResponse.class);

        if (responseEntity.getStatusCode() == HttpStatus.OK && responseEntity.getBody() != null) {
            TTSResponse ttsResponse = responseEntity.getBody();
            // DB에 저장
            saveToS3File(ttsResponse, request, retryRound);
            return ttsResponse;
        } else {
            stateStore.setState(userId,
                    new ManualJobStateStore.JobState("failed", null));
            throw new RuntimeException("TTS Agent 호출 실패");
        }
    }

    private void saveToS3File(TTSResponse ttsResponse, TTSRequest request, int retryRound) {

        S3FileEntity entity = new S3FileEntity();
        String userId = request.getUserId().toString();

        ProjectEntity project = projectRepository.findByProjectId(ttsResponse.getProjectId())
                .orElseThrow(() ->{
                    stateStore.setState(userId,
                            new ManualJobStateStore.JobState("failed", null));
                    return new RuntimeException("Project not found: " + ttsResponse.getProjectId());
                });

        entity.setProject(project);

        // candidateIndex는 translated_candidate_index 또는 dubbed_candidate_index 선택 가능
        entity.setCandidateIndex(ttsResponse.getDubbedCandidateIndex());

        // fileType은 TTSResponse에서 가져오기
        log.info("🔥 Raw fileType='{}' (len={})",
                ttsResponse.getFileType(),
                ttsResponse.getFileType() != null ? ttsResponse.getFileType().length() : 0
        );

        String raw = ttsResponse.getFileType();
        if (raw == null) {
            stateStore.setState(userId,
                    new ManualJobStateStore.JobState("failed", null));
            throw new RuntimeException("fileType is null from TTSResponse");
        }

        String normalized = raw.trim().toLowerCase();

        log.info("🔥 Normalized fileType='{}'", normalized);

        try {
            entity.setFileType(FileType.valueOf(normalized));
        } catch (Exception e) {
            stateStore.setState(userId,
                    new ManualJobStateStore.JobState("failed", null));
            log.error("❌ Invalid fileType received: '{}'", raw);
            throw e;
        }

        // S3 key / download url
        entity.setS3Key(ttsResponse.getS3Key());
        entity.setDownloadUrl(ttsResponse.getDownloadUrl());
        entity.setGenerationRound(retryRound);

        s3FileRepository.save(entity);
    }

}