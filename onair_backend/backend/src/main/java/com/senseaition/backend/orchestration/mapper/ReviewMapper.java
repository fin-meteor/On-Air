package com.senseaition.backend.orchestration.mapper;

import com.senseaition.backend.orchestration.dto.request.ReviewRequest;
import com.senseaition.backend.orchestration.dto.response.SimilarityResponse;
import com.senseaition.backend.orchestration.dto.response.QualityResponse;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.factory.Mappers;

@Mapper(componentModel = "spring")
public interface ReviewMapper {

    ReviewMapper INSTANCE = Mappers.getMapper(ReviewMapper.class);


    // ==========================
    // SimilarityData 매핑
    // ==========================
    @Mapping(target = "scores", source = "scores")
    @Mapping(target = "detailedFeedback", source = "detailedFeedback")
    ReviewRequest.SimilarityData toSimilarityData(SimilarityResponse.SimilarityData src);


    // Scores 매핑
    @Mapping(target = "rateSimilarity", source = "rateSimilarity")
    @Mapping(target = "pitchSimilarity", source = "pitchSimilarity")
    @Mapping(target = "energySimilarity", source = "energySimilarity")
    @Mapping(target = "pauseSimilarity", source = "pauseSimilarity")
    @Mapping(target = "overallScore", source = "overallScore")
    ReviewRequest.SimilarityData.Scores toScores(SimilarityResponse.SimilarityData.Scores src);


    // DetailedFeedback 매핑
    @Mapping(target = "feedbackPoints", source = "feedbackPoints")
    ReviewRequest.SimilarityData.DetailedFeedback toDetailedFeedback(
            SimilarityResponse.SimilarityData.DetailedFeedback src
    );


    // FeedbackPoint 매핑
    @Mapping(target = "dubWord", source = "dubWord")
    @Mapping(target = "rateSuggestion", source = "rateSuggestion")
    @Mapping(target = "rateRefValue", source = "rateRefValue")
    @Mapping(target = "rateDubValue", source = "rateDubValue")
    @Mapping(target = "pitchSuggestion", source = "pitchSuggestion")
    @Mapping(target = "pitchRefValue", source = "pitchRefValue")
    @Mapping(target = "pitchDubValue", source = "pitchDubValue")
    @Mapping(target = "pauseSuggestion", source = "pauseSuggestion")
    @Mapping(target = "pauseRefValue", source = "pauseRefValue")
    @Mapping(target = "pauseDubValue", source = "pauseDubValue")
    ReviewRequest.SimilarityData.DetailedFeedback.FeedbackPoint toFeedbackPoint(
            SimilarityResponse.SimilarityData.DetailedFeedback.FeedbackPoint src
    );


    // ==========================
    // QualityData 매핑
    // ==========================
    @Mapping(target = "mosScore", source = "mosScore")
    @Mapping(target = "werScore", source = "werScore")
    @Mapping(target = "avgOffsetMs", source = "avgOffsetMs")
    @Mapping(target = "maxOffsetMs", source = "maxOffsetMs")
    @Mapping(target = "clipRate", source = "clipRate")
    @Mapping(target = "noiseHiss", source = "noiseHiss")
    @Mapping(target = "noiseHum", source = "noiseHum")
    @Mapping(target = "speechRateWpm", source = "speechRateWpm")
    ReviewRequest.QualityData toQualityData(QualityResponse.QualityData src);
}
