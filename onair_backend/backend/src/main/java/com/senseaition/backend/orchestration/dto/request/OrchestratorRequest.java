package com.senseaition.backend.orchestration.dto.request;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.Map;
import java.util.UUID;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class OrchestratorRequest {

    // 업로드된 원본 음성 파일 S3 다운로드 경로
    @JsonProperty("user_id")
    private UUID userId;

    @JsonProperty("project_id")
    private UUID projectId;

    @JsonProperty("prefix")
    private String prefix;

    @JsonProperty("key")
    private String key;

    // STT, 번역 관련 설정
    private String originalLanguage;
    private String targetLanguage;            // 예: "en-US"

}
