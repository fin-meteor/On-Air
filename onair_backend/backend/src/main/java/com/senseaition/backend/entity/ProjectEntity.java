package com.senseaition.backend.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.ToString;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Entity
@Data
@Table(name = "project")
public class ProjectEntity {

    @Id
    @GeneratedValue
    @Column(name = "project_id", columnDefinition = "UUID")
    private UUID projectId;

    @ManyToOne
    @ToString.Exclude
    @JoinColumn(name = "user_id", nullable = false)
    private UserEntity user;

    @Column(name = "title")
    private String title;

    @Column(name = "description")
    private String description;

    @Column(name = "projecttype")
    private String projectType;

    @Column(name = "created_at")
    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(name = "updated_at")
    private LocalDateTime updatedAt = LocalDateTime.now();

    @OneToMany(mappedBy = "project", cascade = CascadeType.ALL)
    private List<TranscriptEntity> transcripts;

    @OneToMany(mappedBy = "project", cascade = CascadeType.ALL)
    private List<EvaluationEntity> evaluations;

    @OneToMany(mappedBy = "project", cascade = CascadeType.ALL)
    private List<S3FileEntity> s3Files;
}