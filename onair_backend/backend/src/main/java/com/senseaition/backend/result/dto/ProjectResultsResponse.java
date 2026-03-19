package com.senseaition.backend.result.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProjectResultsResponse {
    private boolean success;
    private DataPayload data;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class DataPayload {
        private String projectId;
        private String projectName;
        private String projectType;
        private String completedAt;
        private String topRecommendation;
        private List<DubbingCandidateDto> candidates;
        private Object customWorkflow;
    }
}

