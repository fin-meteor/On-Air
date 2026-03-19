package com.senseaition.backend.repository;

import com.senseaition.backend.entity.FileType;
import com.senseaition.backend.entity.ProjectEntity;
import com.senseaition.backend.entity.S3FileEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface S3FileRepository extends JpaRepository<S3FileEntity, UUID> {
    Optional<S3FileEntity> findByProjectAndCandidateIndex(ProjectEntity project, Integer candidateIndex);

    @Query("SELECT f FROM S3FileEntity f " +
            "WHERE f.project = :project AND f.candidateIndex = :index " +
            "ORDER BY f.generationRound DESC")
    List<S3FileEntity> findLatestByProjectAndCandidateIndex(
            @Param("project") ProjectEntity project,
            @Param("index") Integer candidateIndex);
}
