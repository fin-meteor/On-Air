package com.senseaition.backend.repository;

import com.senseaition.backend.entity.ProjectEntity;
import com.senseaition.backend.entity.UserEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ProjectRepository extends JpaRepository<ProjectEntity, UUID> {
    List<ProjectEntity> findByUser(UserEntity user);
    Optional<ProjectEntity> findByProjectId(UUID projectId);
    List<ProjectEntity> findAllByUserUserId(UUID userId);
}
