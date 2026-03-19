package com.senseaition.backend.entity;

import jakarta.persistence.*;
import lombok.Data;

import java.util.List;
import java.util.UUID;

import java.util.*;

@Entity
@Data
@Table(name = "transcript")
public class TranscriptEntity {

    @Id
    @GeneratedValue
    @Column(name = "transcript_id", columnDefinition = "UUID")
    private UUID transcriptId;

    @ManyToOne
    @JoinColumn(name = "project_id", nullable = false)
    private ProjectEntity project;

    @Column(name = "origin_language")
    private String originLanguage;

    @Column(name = "translation_language")
    private String translationLanguage;

    @Column(name = "origin_text")
    private String originText;

    @OneToMany(mappedBy = "transcript", cascade = CascadeType.ALL)
    private List<TranslationCandidateEntity> translationCandidates = new ArrayList<>();

    @OneToMany(mappedBy = "transcript", cascade = CascadeType.ALL)
    private List<ProsodyEntity> prosodyList = new ArrayList<>();
}
