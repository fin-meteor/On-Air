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
public class ProsodyRequest {

    @JsonProperty("user_id")
    private UUID userId;

    @JsonProperty("project_id")
    private UUID projectId;

    @JsonProperty("origin_text")
    private String originText;

    @JsonProperty("origin_language")
    private String originLanguage;

    @JsonProperty("prefix")
    private String prefix;

    @JsonProperty("key")
    private String key;

    @JsonProperty("dubbed_candidate_index")
    private Integer dubbedCandidateIndex;
}
