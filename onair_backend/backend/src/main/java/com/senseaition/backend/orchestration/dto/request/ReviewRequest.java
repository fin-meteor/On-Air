package com.senseaition.backend.orchestration.dto.request;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.senseaition.backend.orchestration.dto.response.QualityResponse;
import com.senseaition.backend.orchestration.dto.response.SimilarityResponse;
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
public class ReviewRequest {

    @JsonProperty("user_id")
    private UUID userId;

    @JsonProperty("project_id")
    private UUID projectId;

    @JsonProperty("dubbed_candidate_index")
    private Integer dubbedCandidateIndex;

    @JsonProperty("similarity_data")
    private SimilarityData similarityData;

    @JsonProperty("quality_data")
    private QualityData qualityData;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SimilarityData {

        @JsonProperty("scores")
        private Scores scores;

        @JsonProperty("detailed_feedback")
        private DetailedFeedback detailedFeedback;

        @Data
        @NoArgsConstructor
        @AllArgsConstructor
        public static class Scores {

            @JsonProperty("rate_similarity")
            private Double rateSimilarity;

            @JsonProperty("pitch_similarity")
            private Double pitchSimilarity;

            @JsonProperty("energy_similarity")
            private Double energySimilarity;

            @JsonProperty("pause_similarity")
            private Double pauseSimilarity;

            @JsonProperty("overall_score")
            private Double overallScore;
        }

        @Data
        @NoArgsConstructor
        @AllArgsConstructor
        public static class DetailedFeedback {

            @JsonProperty("feedback_points")
            private List<FeedbackPoint> feedbackPoints;

            @Data
            @NoArgsConstructor
            @AllArgsConstructor
            public static class FeedbackPoint {

                @JsonProperty("dub_word")
                private String dubWord;

                @JsonProperty("rate_suggestion")
                private String rateSuggestion;

                @JsonProperty("rate_ref_value")
                private Double rateRefValue;

                @JsonProperty("rate_dub_value")
                private Double rateDubValue;

                @JsonProperty("pitch_suggestion")
                private String pitchSuggestion;

                @JsonProperty("pitch_ref_value")
                private Double pitchRefValue;

                @JsonProperty("pitch_dub_value")
                private Double pitchDubValue;

                @JsonProperty("pause_suggestion")
                private String pauseSuggestion;

                @JsonProperty("pause_ref_value")
                private Double pauseRefValue;

                @JsonProperty("pause_dub_value")
                private Double pauseDubValue;
            }
        }
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class QualityData {

        @JsonProperty("mos_score")
        private Double mosScore;

        @JsonProperty("wer_score")
        private Double werScore;

        @JsonProperty("avg_offset_ms")
        private Double avgOffsetMs;

        @JsonProperty("max_offset_ms")
        private Double maxOffsetMs;

        @JsonProperty("clip_rate")
        private Double clipRate;

        @JsonProperty("noise_hiss")
        private Double noiseHiss;

        @JsonProperty("noise_hum")
        private Double noiseHum;

        @JsonProperty("speech_rate_wpm")
        private Double speechRateWpm;
    }

}
