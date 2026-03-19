package com.senseaition.backend.orchestration.dto.request;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TTSRequest {

    @JsonProperty("user_id")
    private UUID userId;

    @JsonProperty("project_id")
    private UUID projectId;

    @JsonProperty("dubbed_candidate_index")
    private Integer dubbedCandidateIndex;

    @JsonProperty("translated_candidate_index")
    private Integer translatedCandidateIndex;

    @JsonProperty("translated_text")
    private String translatedText;

    @JsonProperty("s3_vocal")
    private List<S3Info> s3Vocal;

    @JsonProperty("s3_json")
    private List<S3Info> s3Json;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class S3Info {
        private String prefix;
        private String key;
    }

    @JsonProperty("prosody_feedback")
    private String prosodyFeedback;

}