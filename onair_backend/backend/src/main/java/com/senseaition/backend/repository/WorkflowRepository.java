package com.senseaition.backend.repository;

import com.senseaition.backend.entity.WorkflowEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface WorkflowRepository extends JpaRepository<WorkflowEntity, UUID> {
    Optional<WorkflowEntity> findByProjectIdAndNodeId(UUID projectId, String nodeId);
    List<WorkflowEntity> findAllByProjectId(UUID projectId);
    void deleteByProjectId(UUID projectId);
}

