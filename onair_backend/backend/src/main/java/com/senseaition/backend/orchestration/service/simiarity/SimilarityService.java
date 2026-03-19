package com.senseaition.backend.orchestration.service.simiarity;

import com.senseaition.backend.manual.state.ManualJobStateStore;
import com.senseaition.backend.orchestration.dto.request.SimilarityRequest;
import com.senseaition.backend.orchestration.dto.response.SimilarityResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

@Service
@RequiredArgsConstructor
public class SimilarityService {

    private final RestTemplate restTemplate = new RestTemplate();
    private static final String SIMILARITY_AGENT_URL = "http://gateway:8000/ai/similarity";
    private final ManualJobStateStore stateStore;

    public SimilarityResponse evaluateSimilarity(SimilarityRequest request) {

        String userId = request.getUserId().toString();
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        HttpEntity<SimilarityRequest> entity = new HttpEntity<>(request, headers);

        ResponseEntity<SimilarityResponse> responseEntity =
                restTemplate.postForEntity(SIMILARITY_AGENT_URL, entity, SimilarityResponse.class);

        if (responseEntity.getStatusCode() == HttpStatus.OK && responseEntity.getBody() != null) {
            return responseEntity.getBody();
        } else {
            stateStore.setState(userId,
                    new ManualJobStateStore.JobState("failed", null));
            throw new RuntimeException("Similarity Agent 호출 실패");
        }
    }

}
