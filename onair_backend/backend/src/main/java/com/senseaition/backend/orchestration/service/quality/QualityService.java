package com.senseaition.backend.orchestration.service.quality;

import com.senseaition.backend.manual.state.ManualJobStateStore;
import com.senseaition.backend.orchestration.dto.request.QualityRequest;
import com.senseaition.backend.orchestration.dto.response.QualityResponse;
import lombok.extern.slf4j.Slf4j;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.http.client.ClientHttpRequestInterceptor;
import org.springframework.http.client.ClientHttpResponse;
import org.springframework.stereotype.Service;
import org.springframework.web.client.*;

import org.springframework.http.client.BufferingClientHttpRequestFactory;
import org.springframework.http.client.SimpleClientHttpRequestFactory;

import jakarta.annotation.PostConstruct;
import java.nio.charset.StandardCharsets;

@Slf4j
@Service
@RequiredArgsConstructor
public class QualityService {

    private final ManualJobStateStore stateStore;
    private RestTemplate restTemplate;

    private static final String QUALITY_AGENT_URL = "http://gateway:8000/ai/quality";

    /** =======================================================
     *   RestTemplate 초기화 및 Interceptor 등록 (중복 생성자 제거)
     * ======================================================= */
    @PostConstruct
    public void init() {
        this.restTemplate = new RestTemplate(
                new BufferingClientHttpRequestFactory(new SimpleClientHttpRequestFactory())
        );
        this.restTemplate.getInterceptors().add(loggingInterceptor());
    }

    /** =======================================================
     *   RestTemplate RAW Request / Response Logging Interceptor
     * ======================================================= */
    private ClientHttpRequestInterceptor loggingInterceptor() {
        return (request, body, execution) -> {

            log.info("========= [RestTemplate REQUEST] =========");
            log.info("URI     : {}", request.getURI());
            log.info("Method  : {}", request.getMethod());
            log.info("Headers : {}", request.getHeaders());
            log.info("Body    : {}", new String(body, StandardCharsets.UTF_8));

            ClientHttpResponse response = execution.execute(request, body);

            String rawResponseBody = new String(response.getBody().readAllBytes(), StandardCharsets.UTF_8);

            log.info("========= [RestTemplate RESPONSE] =========");
            log.info("Status  : {}", response.getStatusCode());
            log.info("Headers : {}", response.getHeaders());
            log.info("Raw Body: {}", rawResponseBody);

            return response;
        };
    }

    /** =======================================================
     *                품질 검사 API 호출
     * ======================================================= */
    public QualityResponse evaluateQuality(QualityRequest request) {

        String userId = request.getUserId().toString();

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        HttpEntity<QualityRequest> entity = new HttpEntity<>(request, headers);

        ResponseEntity<QualityResponse> responseEntity;

        try {
            // 1차 — QualityResponse.class로 역직렬화 시도
            responseEntity = restTemplate.postForEntity(
                    QUALITY_AGENT_URL, entity, QualityResponse.class
            );

        } catch (RestClientException e) {
            log.error("[QualityService] ❗ JSON 역직렬화 오류 발생!", e);

            // 2차 — RAW String Body 직접 확인
            ResponseEntity<String> rawResp = restTemplate.postForEntity(
                    QUALITY_AGENT_URL, entity, String.class
            );

            log.error("[QualityService] ❗ RAW BODY (String) = {}", rawResp.getBody());
            throw e;
        }

        // Logging
        log.info("[QualityService] ✔ Parsed Response = {}", responseEntity.getBody());

        // 3차 — 응답이 실제로 무엇인지 다시 확인
        ResponseEntity<String> rawResponse = restTemplate.postForEntity(
                QUALITY_AGENT_URL, entity, String.class
        );
        log.info("[QualityService] RAW STRING BODY (2nd check) = {}", rawResponse.getBody());

        if (responseEntity.getStatusCode() == HttpStatus.OK && responseEntity.getBody() != null) {
            return responseEntity.getBody();
        }

        // 실패 처리
        stateStore.setState(userId,
                new ManualJobStateStore.JobState("failed", null));

        throw new RuntimeException(
                "Quality Agent 호출 실패: 응답이 비정상적임. status=" + responseEntity.getStatusCode()
        );
    }
}
