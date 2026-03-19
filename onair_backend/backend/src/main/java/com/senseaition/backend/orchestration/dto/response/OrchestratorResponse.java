package com.senseaition.backend.orchestration.dto.response;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class OrchestratorResponse {
    // 업로드된 원본 음성 파일 S3 다운로드 경로
    @JsonProperty("user_id")
    private UUID userId;

    @JsonProperty("project_id")
    private UUID projectId;

    @JsonProperty("download_url")
    private String downloadUrl;
}
