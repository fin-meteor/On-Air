package com.senseaition.backend.custom.dto;

import lombok.Data;
import java.util.List;
import java.util.Map;

@Data
public class WorkflowSaveRequest {

    // optional: 없으면 새 프로젝트 생성
    private String projectId;

    // 프로젝트 정보
    private String title;
    private String description;
    private String projectType;

    // 그래프
    private List<Map<String, Object>> nodes;
    private List<Map<String, Object>> edges;
}
