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
public class TranslationResponse {

    @JsonProperty("user_id")
    private UUID userId;

    @JsonProperty("project_id")
    private UUID projectId;

    @JsonProperty("outputs")
    private Outputs outputs;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Outputs {

        @JsonProperty("origin_text")
        private String originText;

        @JsonProperty("translated_language")
        private String translatedLanguage;

        @JsonProperty("status")
        private String status;

        @JsonProperty("results")
        private List<Result> results;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Result {

        @JsonProperty("translated_candidate_index")
        private int translatedCandidateIndex;

        @JsonProperty("model_name")
        private String modelName;

        @JsonProperty("prompt_info")
        private String promptInfo;

        @JsonProperty("translated_text")
        private String translatedText;

        @JsonProperty("status")
        private String status;
    }
}
