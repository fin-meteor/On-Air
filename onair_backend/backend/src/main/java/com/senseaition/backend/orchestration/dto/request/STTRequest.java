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
public class STTRequest {
    @JsonProperty("user_id")
    private UUID userId;

    @JsonProperty("project_id")
    private UUID projectId;

    @JsonProperty("prefix")
    private String prefix;

    @JsonProperty("key")
    private String key;

    @JsonProperty("origin_language")
    private String originLanguage;
}