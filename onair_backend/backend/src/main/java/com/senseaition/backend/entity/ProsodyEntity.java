package com.senseaition.backend.entity;

import jakarta.persistence.*;
import java.util.UUID;

@Entity
@Table(name = "prosody")
public class ProsodyEntity {

    @Id
    @GeneratedValue
    @Column(name = "prosody_id", columnDefinition = "UUID")
    private UUID prosodyId;

    @ManyToOne
    @JoinColumn(name = "transcript_id", nullable = false)
    private TranscriptEntity transcript;

    @Column(name = "sentence_index")
    private Integer sentenceIndex;

    @Column(name = "start_time")
    private java.math.BigDecimal startTime;

    @Column(name = "end_time")
    private java.math.BigDecimal endTime;

    @Column(name = "pitch")
    private java.math.BigDecimal pitch;

    @Column(name = "energy")
    private java.math.BigDecimal energy;

    @Column(name = "pause")
    private java.math.BigDecimal pause;

    @Column(name = "speaking_rate")
    private java.math.BigDecimal speakingRate;
}