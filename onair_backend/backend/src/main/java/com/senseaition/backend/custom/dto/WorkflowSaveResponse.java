package com.senseaition.backend.custom.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class WorkflowSaveResponse {
    private boolean success;
    private String projectId;
    private String message;
}
