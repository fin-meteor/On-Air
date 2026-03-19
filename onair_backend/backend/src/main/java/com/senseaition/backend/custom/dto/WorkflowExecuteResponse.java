package com.senseaition.backend.custom.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class WorkflowExecuteResponse {
    private boolean success;

    private String project_id;
    private String status;
    private String message;
    private String translationText;
}
