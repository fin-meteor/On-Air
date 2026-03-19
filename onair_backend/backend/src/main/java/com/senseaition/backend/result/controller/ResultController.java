package com.senseaition.backend.result.controller;

import com.senseaition.backend.entity.S3FileEntity;
import com.senseaition.backend.repository.S3FileRepository;
import com.senseaition.backend.result.dto.*;
import com.senseaition.backend.result.service.*;
import com.senseaition.backend.service.S3UrlService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.io.InputStreamResource;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;

import java.net.URI;
import java.util.UUID;

@RestController
@RequestMapping("/projects")
@RequiredArgsConstructor
@Slf4j
public class ResultController {

    private final ProjectResultsService resultsService;
    private final S3FileRepository s3FileRepository;
    private final S3UrlService s3UrlService;
    private final RestTemplate restTemplate = new RestTemplate();

    @GetMapping("/{projectId}/results")
    public ResponseEntity<ProjectResultsResponse> getResults(@PathVariable String projectId) {
        return ResponseEntity.ok(resultsService.getResults(projectId));
    }

    @GetMapping("/audio/{fileId}")
    public ResponseEntity<InputStreamResource> streamAudio(
            @PathVariable UUID fileId,
            @RequestHeader(value = "Range", required = false) String rangeHeader
    ) {
        try {
            // 1. 파일 조회
            S3FileEntity file = s3FileRepository.findById(fileId)
                    .orElseThrow(() -> new IllegalArgumentException("파일을 찾을 수 없습니다."));

            // 2. Presigned URL 생성
            String presignedUrl = s3UrlService.generatePresignedUrl(file.getS3Key());
            log.info("🎧 Presigned URL로 S3에서 오디오 가져오는 중: {}", presignedUrl);

            // 3. Range 헤더 추가 (시크바 지원)
            HttpHeaders headers = new HttpHeaders();
            if (rangeHeader != null) {
                headers.add("Range", rangeHeader);
            }

            HttpEntity<Void> entity = new HttpEntity<>(headers);

            // 4. S3에서 실제 파일 받아오기
            ResponseEntity<InputStreamResource> s3Response = restTemplate.exchange(
                    URI.create(presignedUrl),
                    HttpMethod.GET,
                    entity,
                    InputStreamResource.class
            );

            // 5. 브라우저로 그대로 스트리밍
            HttpHeaders responseHeaders = new HttpHeaders();
            responseHeaders.setContentType(MediaType.parseMediaType("audio/wav"));
            responseHeaders.set("Accept-Ranges", "bytes");

            return ResponseEntity
                    .status(s3Response.getStatusCode())
                    .headers(responseHeaders)
                    .body(s3Response.getBody());

        } catch (Exception e) {
            log.error("❌ 오디오 스트리밍 실패: {}", e.getMessage());
            return ResponseEntity.status(500).build();
        }
    }
}
