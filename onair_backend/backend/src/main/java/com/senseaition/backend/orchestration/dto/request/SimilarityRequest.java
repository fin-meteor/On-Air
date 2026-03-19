package com.senseaition.backend.orchestration.dto.request;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SimilarityRequest {
    @JsonProperty("user_id")
    private UUID userId;

    @JsonProperty("project_id")
    private UUID projectId;

    @JsonProperty("dubbed_candidate_index")
    private Integer dubbedCandidateIndex;

    @JsonProperty("original_s3_key")
    private String originalProsodyKey;

    @JsonProperty("dubbing_s3_key")
    private String dubbingProsodyKey;
    //@JsonProperty("original_prosody_data")
    //private String originalProsodyData;

    //@JsonProperty("dubbing_prosody_data")
    //private String dubbingProsodyData;
}
