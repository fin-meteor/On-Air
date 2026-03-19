package com.senseaition.backend.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;

@Service
@RequiredArgsConstructor
@Slf4j
public class S3UploaderService {

    private final S3Client s3Client;

    @Value("${cloud.aws.s3.bucket}")
    private String bucketName;

    public void uploadFile(String key, MultipartFile file, String contentType) {
        try {
            PutObjectRequest putReq = PutObjectRequest.builder()
                    .bucket(bucketName)
                    .key(key)
                    .contentType(contentType)
                    .build();

            s3Client.putObject(putReq, RequestBody.fromBytes(file.getBytes()));
            log.info("✅ S3 업로드 완료: {}/{}", bucketName, key);

        } catch (Exception e) {
            log.error("❌ S3 업로드 실패 (key={}): {}", key, e.getMessage(), e);
            throw new RuntimeException("S3 업로드 실패", e);
        }
    }
}
