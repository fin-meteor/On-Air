package com.senseaition.backend.custom.dto;

import lombok.Data;
import java.util.List;
import java.util.Map;

@Data
public class WorkflowExecuteRequest {

    private String projectId;

    private List<Map<String, Object>> nodes;
    private List<Map<String, Object>> edges;
    private Map<String, Object> config;

    private String title;
    private String description;
    private String projectType;
}

