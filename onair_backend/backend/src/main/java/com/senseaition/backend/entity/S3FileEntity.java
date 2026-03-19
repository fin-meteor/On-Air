package com.senseaition.backend.entity;

import jakarta.persistence.*;
import lombok.Data;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.util.UUID;

@Entity
@Data
@Table(name = "s3file")
public class S3FileEntity {

    @Id
    @GeneratedValue
    @Column(name = "file_id", columnDefinition = "UUID")
    private UUID fileId;

    @ManyToOne
    @JoinColumn(name = "project_id", nullable = false)
    private ProjectEntity project;

    @Column(name = "generation_round")
    private Integer generationRound;

    @Enumerated(EnumType.STRING)
    @JdbcTypeCode(SqlTypes.NAMED_ENUM)
    @Column(name = "file_type", columnDefinition = "file_type_enum")
    private FileType fileType;

    @Column(name = "candidate_index")
    private Integer candidateIndex;

    @Column(name = "s3_key")
    private String s3Key;

    @Column(name = "download_url")
    private String downloadUrl;
}
