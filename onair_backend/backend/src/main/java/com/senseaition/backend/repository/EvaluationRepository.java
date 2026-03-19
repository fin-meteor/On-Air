package com.senseaition.backend.repository;

import com.senseaition.backend.entity.EvaluationEntity;
import com.senseaition.backend.entity.ProjectEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface EvaluationRepository extends JpaRepository<EvaluationEntity, UUID> {

    // manual
    Optional<EvaluationEntity> findTopByProject_ProjectIdOrderByEvaluationIdDesc(UUID projectId);

    // custom
    List<EvaluationEntity> findByProject_ProjectIdOrderByEvaluationIdAsc(UUID projectId);
}