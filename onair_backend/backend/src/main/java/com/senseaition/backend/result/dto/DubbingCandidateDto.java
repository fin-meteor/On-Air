package com.senseaition.backend.result.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DubbingCandidateDto {
    private String id;
    private String fileId;
    private String name;
    private String audioUrl;
    private String script;
    private List<TimestampSegmentDto> timestamps;
    private ScoreDto scores;
    private String aiReview;
}

