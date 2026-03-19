package com.senseaition.backend.entity;

import jakarta.persistence.*;
import lombok.Data;

import java.util.UUID;

@Entity
@Data
@Table(name = "translation_candidate")
public class TranslationCandidateEntity {

    @Id
    @GeneratedValue
    @Column(name = "candidate_id", columnDefinition = "UUID")
    private UUID candidateId;

    @ManyToOne
    @JoinColumn(name = "transcript_id", nullable = false)
    private TranscriptEntity transcript;

    @Column(name = "translation_round")
    private Integer translationRound;

    @Column(name = "candidate_index")
    private Integer candidateIndex;

    @Column(name = "model_name")
    private String modelName;

    @Column(name = "translated_text")
    private String translatedText;
}
