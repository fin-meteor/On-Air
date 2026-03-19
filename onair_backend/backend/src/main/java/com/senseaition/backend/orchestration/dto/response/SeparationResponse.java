package com.senseaition.backend.orchestration.dto.response;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.UUID;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class SeparationResponse {

    @JsonProperty("message")
    private String message;

    @JsonProperty("user_id")
    private UUID userId;

    @JsonProperty("project_id")
    private UUID projectId;

    @JsonProperty("upload_vocal")
    private List<FileInfo> uploadVocal;

    @JsonProperty("upload_background")
    private List<FileInfo> uploadBackground;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class FileInfo {

        @JsonProperty("file_type")
        private String fileType;

        @JsonProperty("s3_key")
        private String s3Key;

        @JsonProperty("download_url")
        private String downloadUrl;
    }
}
