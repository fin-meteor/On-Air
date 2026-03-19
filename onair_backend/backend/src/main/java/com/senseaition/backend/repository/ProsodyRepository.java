package com.senseaition.backend.repository;

import com.senseaition.backend.entity.ProsodyEntity;
import com.senseaition.backend.entity.TranscriptEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface ProsodyRepository extends JpaRepository<ProsodyEntity, UUID> {
    List<ProsodyEntity> findByTranscriptOrderBySentenceIndexAsc(TranscriptEntity transcript);
}
