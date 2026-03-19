package com.senseaition.backend.orchestration.dto.response;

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
public class ReviewResponse {
    @JsonProperty("user_id")
    private UUID userId;

    @JsonProperty("project_id")
    private UUID projectId;

    @JsonProperty("dubbed_candidate_index")
    private Integer dubbedCandidateIndex;

    @JsonProperty("review_data")
    private ReviewData reviewData;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ReviewData {

        @JsonProperty("is_pass")
        private boolean isPass;

        @JsonProperty("similarity_score")
        private double similarityScore;

        @JsonProperty("quality_score")
        private double qualityScore;

        @JsonProperty("mos_score")
        private double mosScore;

        @JsonProperty("wer_score")
        private double werScore;

        @JsonProperty("overall_score")
        private double overallScore;

        @JsonProperty("translation_feedback")
        private String translationFeedback;

        @JsonProperty("prosody_feedback")
        private String prosodyFeedback;

        @JsonProperty("overall_feedback")
        private String overallFeedback;
    }
}
