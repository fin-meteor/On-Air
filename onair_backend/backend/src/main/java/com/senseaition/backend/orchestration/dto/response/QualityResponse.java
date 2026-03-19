package com.senseaition.backend.orchestration.dto.response;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class QualityResponse {

    @JsonProperty("user_id")
    private UUID userId;

    @JsonProperty("project_id")
    private UUID projectId;

    @JsonProperty("dubbed_candidate_index")
    private Integer dubbedCandidateIndex;

    @JsonProperty("quality_data")
    private QualityData qualityData;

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
