package com.senseaition.backend.repository;

import com.senseaition.backend.entity.TranscriptEntity;
import com.senseaition.backend.entity.TranslationCandidateEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface TranslationCandidateRepository extends JpaRepository<TranslationCandidateEntity, UUID> {
    Optional<TranslationCandidateEntity> findByTranscript_TranscriptIdAndCandidateIndex(
            UUID transcriptId,
            Integer candidateIndex
    );
}
