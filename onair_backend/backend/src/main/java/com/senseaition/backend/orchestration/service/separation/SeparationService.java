package com.senseaition.backend.orchestration.service.separation;

import com.senseaition.backend.manual.state.ManualJobStateStore;
import com.senseaition.backend.orchestration.dto.request.SeparationRequest;
import com.senseaition.backend.orchestration.dto.response.SeparationResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.http.*;
import java.util.HashMap;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class SeparationService {

    private final RestTemplate restTemplate = new RestTemplate();
    private static final String SEPARATION_AGENT_URL = "https://ai.psw-lright.com/separate";
    private final ManualJobStateStore stateStore;

    public SeparationResponse separateAudio(SeparationRequest request) {

        String userId = request.getUserId().toString();

        // HTTP 헤더 설정
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        // SeparationRequest 객체 자체를 body에 담기
        HttpEntity<SeparationRequest> entity = new HttpEntity<>(request, headers);

        // FastAPI 호출
        ResponseEntity<SeparationResponse> responseEntity =
                restTemplate.postForEntity(SEPARATION_AGENT_URL, entity, SeparationResponse.class);

        // 응답 검증 및 반환
        if (responseEntity.getStatusCode() == HttpStatus.OK && responseEntity.getBody() != null) {
            return responseEntity.getBody();
        } else {
            stateStore.setState(userId,
                    new ManualJobStateStore.JobState("failed", null));
            throw new RuntimeException("Separation Agent 호출 실패: " + responseEntity.getStatusCode());
        }
    }
}
