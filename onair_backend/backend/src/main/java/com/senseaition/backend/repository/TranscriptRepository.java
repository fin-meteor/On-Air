package com.senseaition.backend.repository;

import com.senseaition.backend.entity.ProjectEntity;
import com.senseaition.backend.entity.TranscriptEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface TranscriptRepository extends JpaRepository<TranscriptEntity, UUID> {
    List<TranscriptEntity> findByProject(ProjectEntity project);

    @Query("SELECT t FROM TranscriptEntity t WHERE t.project.projectId = :projectId")
    List<TranscriptEntity> findByProjectId(@Param("projectId") UUID projectId);

    Optional<TranscriptEntity> findFirstByProject_ProjectIdOrderByTranscriptIdDesc(UUID projectId);

    Optional<TranscriptEntity> findByProject_ProjectId(UUID projectId);
}
