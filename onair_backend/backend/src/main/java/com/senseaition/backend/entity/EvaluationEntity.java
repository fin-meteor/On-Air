package com.senseaition.backend.entity;

import jakarta.persistence.*;
import java.util.UUID;

import lombok.Data;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.annotations.Type;
import org.hibernate.type.SqlTypes;

@Entity
@Data
@Table(name = "evaluation")
public class EvaluationEntity {

    @Id
    @GeneratedValue
    @Column(name = "evaluation_id", columnDefinition = "UUID")
    private UUID evaluationId;

    @ManyToOne
    @JoinColumn(name = "project_id", nullable = false)
    private ProjectEntity project;

    @ManyToOne
    @JoinColumn(name = "file_id", nullable = false)
    private S3FileEntity file;

    @Column(name = "mos_score", precision = 10, scale = 4)
    private java.math.BigDecimal mosScore;

    @Column(name = "wer_score", precision = 10, scale = 4)
    private java.math.BigDecimal werScore;

    @Column(name = "translation_score", precision = 10, scale = 4)
    private java.math.BigDecimal translationScore;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "prosody_metrics", columnDefinition = "jsonb")
    private String prosodyMetrics;

    @Column(name = "overall_score")
    private String overallScore;
}
