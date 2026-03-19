package com.senseaition.backend.manual.dto;

import java.util.UUID;

public record ManualProcessRequest(
        UUID userId,
        UUID projectId,
        String prefix,
        String key,
        String originalLanguage,
        String targetLanguage
) {}