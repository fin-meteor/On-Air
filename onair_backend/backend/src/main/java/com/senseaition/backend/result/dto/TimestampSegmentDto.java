package com.senseaition.backend.result.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class TimestampSegmentDto {
    private double start;
    private double end;
    private String text;
}
