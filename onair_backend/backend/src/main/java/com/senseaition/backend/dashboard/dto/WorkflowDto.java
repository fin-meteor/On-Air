package com.senseaition.backend.dashboard.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class WorkflowDto {

    private String workflow_id;
    private String node_id;
    private String type;
    private String position_x;
    private String position_y;
    private String target;
    private String memo;
}