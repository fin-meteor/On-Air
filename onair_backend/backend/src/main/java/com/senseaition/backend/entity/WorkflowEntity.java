package com.senseaition.backend.entity;

import jakarta.persistence.*;
import lombok.*;

import java.util.UUID;

@Entity
@Table(name = "workflow")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class WorkflowEntity {

    @Id
    @GeneratedValue
    @Column(name = "workflow_id", columnDefinition = "UUID")
    private UUID workflowId;

    @Column(name = "project_id", columnDefinition = "UUID", nullable = false)
    private UUID projectId;

    @Column(name = "node_id", nullable = false)
    private String nodeId;

    @Column(name = "type", nullable = false)
    private String type;

    @Column(name = "position_x")
    private String positionX;

    @Column(name = "position_y")
    private String positionY;

    @Column(name = "target")
    private String target;

    @Column(name = "memo")
    private String memo;
}
