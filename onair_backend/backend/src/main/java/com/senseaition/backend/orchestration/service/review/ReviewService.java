package com.senseaition.backend.orchestration.service.review;

import com.senseaition.backend.manual.state.ManualJobStateStore;
import com.senseaition.backend.orchestration.dto.request.ReviewRequest;
import com.senseaition.backend.orchestration.dto.response.ReviewResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

@Service
@RequiredArgsConstructor
public class ReviewService {

    private final RestTemplate restTemplate = new RestTemplate();
    private static final String REVIEW_AGENT_URL = "http://gateway:8000/ai/review";
    private final ManualJobStateStore stateStore;

    public ReviewResponse generateReview(ReviewRequest request) {
        String userId = request.getUserId().toString();
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        HttpEntity<ReviewRequest> entity = new HttpEntity<>(request, headers);

        ResponseEntity<ReviewResponse> responseEntity =
                restTemplate.postForEntity(REVIEW_AGENT_URL, entity, ReviewResponse.class);

        if (responseEntity.getStatusCode() == HttpStatus.OK && responseEntity.getBody() != null) {
            return responseEntity.getBody();
        } else {
            stateStore.setState(userId,
                    new ManualJobStateStore.JobState("failed", null));
            throw new RuntimeException("Review Agent 호출 실패");
        }
    }
}
