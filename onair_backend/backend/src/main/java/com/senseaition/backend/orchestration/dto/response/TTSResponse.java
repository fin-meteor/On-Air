package com.senseaition.backend.orchestration.dto.response;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.senseaition.backend.entity.FileType;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class TTSResponse {

    @JsonProperty("user_id")
    private UUID userId;

    @JsonProperty("project_id")
    private UUID projectId;

    @JsonProperty("dubbed_candidate_index")
    private Integer dubbedCandidateIndex;

    @JsonProperty("translated_candidate_index")
    private Integer translatedCandidateIndex;

    @JsonProperty("file_type")
    private String fileType;

    @JsonProperty("s3_key")
    private String s3Key;

    @JsonProperty("download_url")
    private String downloadUrl;

}
