package com.senseaition.backend.orchestration.service.stt;

import com.senseaition.backend.entity.ProjectEntity;
import com.senseaition.backend.entity.TranscriptEntity;
import com.senseaition.backend.manual.state.ManualJobStateStore;
import com.senseaition.backend.orchestration.dto.request.STTRequest;
import com.senseaition.backend.orchestration.dto.response.STTResponse;
import com.senseaition.backend.repository.ProjectRepository;
import com.senseaition.backend.repository.TranscriptRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.http.*;
import java.util.HashMap;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class STTService {

    private final RestTemplate restTemplate = new RestTemplate();
    private final ProjectRepository projectRepository;
    private final TranscriptRepository transcriptRepository;

    private static final String STT_AGENT_URL = "https://ai.psw-lright.com/stt";
    private final ManualJobStateStore stateStore;

    public STTResponse transcribeAudio(STTRequest request) {

        String userId = request.getUserId().toString();
        // HTTP 헤더 설정
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        HttpEntity<STTRequest> entity = new HttpEntity<>(request, headers);

        // FastAPI 호출
        ResponseEntity<STTResponse> responseEntity =
                restTemplate.postForEntity(STT_AGENT_URL, entity, STTResponse.class);

        if (responseEntity.getStatusCode() != HttpStatus.OK || responseEntity.getBody() == null) {
            stateStore.setState(userId,
                    new ManualJobStateStore.JobState("failed", null));
            throw new RuntimeException("STT Agent 호출 실패: " + responseEntity.getStatusCode());
        }

        STTResponse sttResult = responseEntity.getBody();

        // ProjectEntity 조회 (findByProjectId 사용)
        ProjectEntity project = projectRepository.findByProjectId(request.getProjectId())
                .orElseThrow(() -> {
                    stateStore.setState(userId,
                            new ManualJobStateStore.JobState("failed", null));
                    return new RuntimeException("Project not found: " + request.getProjectId());
                });

        // 기존 Transcript 존재 여부 확인 (없으면 새로 생성)
        TranscriptEntity transcript = transcriptRepository.findByProject(project)
                .stream()
                .findFirst()
                .orElseGet(() -> {
                    TranscriptEntity newTranscript = new TranscriptEntity();
                    newTranscript.setProject(project);
                    return newTranscript;
                });

        // STT 결과를 TranscriptEntity에 저장
        transcript.setOriginLanguage(sttResult.getOriginLanguage());
        transcript.setOriginText(sttResult.getOriginText());
        transcriptRepository.save(transcript);

        //결과 반환
        return sttResult;
    }
}
