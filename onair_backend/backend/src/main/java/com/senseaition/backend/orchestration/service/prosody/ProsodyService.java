package com.senseaition.backend.orchestration.service.prosody;

import com.senseaition.backend.manual.state.ManualJobStateStore;
import com.senseaition.backend.orchestration.dto.request.ProsodyRequest;
import com.senseaition.backend.orchestration.dto.response.ProsodyResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

@Slf4j
@Service
@RequiredArgsConstructor
public class ProsodyService {
    private final RestTemplate restTemplate = new RestTemplate();
    private static final String PROSODY_AGENT_URL = "http://gateway:8000/ai/analyze";
    private final ManualJobStateStore stateStore;

    public ProsodyResponse analyzeProsody(ProsodyRequest request) {

        String userId = request.getUserId().toString();

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        HttpEntity<ProsodyRequest> entity = new HttpEntity<>(request, headers);

        ResponseEntity<ProsodyResponse> responseEntity =
                restTemplate.postForEntity(PROSODY_AGENT_URL, entity, ProsodyResponse.class);

        if (responseEntity.getStatusCode() == HttpStatus.OK && responseEntity.getBody() != null) {
            log.info("🔥 key={})", responseEntity.getBody().getS3Key());
            return responseEntity.getBody();
        } else {
            stateStore.setState(userId,
                    new ManualJobStateStore.JobState("failed", null));
            throw new RuntimeException("Prosody Agent 호출 실패");
        }
    }
}