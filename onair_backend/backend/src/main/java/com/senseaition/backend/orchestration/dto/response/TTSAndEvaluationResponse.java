package com.senseaition.backend.orchestration.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;

import java.util.List;

@Data
@AllArgsConstructor
public class TTSAndEvaluationResponse {
    private List<TTSResponse> ttsResponses;
    private List<ProsodyResponse> allDubbingProsodyResponses;
}
