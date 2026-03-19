package com.senseaition.backend.manual.controller;

import com.senseaition.backend.manual.dto.ManualProcessRequest;
import com.senseaition.backend.manual.service.ManualProcessService;
import com.senseaition.backend.manual.state.ManualJobStateStore;
import com.senseaition.backend.orchestration.service.orchestrator.OrchestratorService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/dubbing/manual")
@RequiredArgsConstructor
public class ManualController {

    private final ManualProcessService manualProcessService;

    private final ManualJobStateStore stateStore;

    @PostMapping(value = "/process", consumes = "multipart/form-data")
    public ResponseEntity<?> process(
            @RequestPart("file") MultipartFile file,
            @RequestPart("originalLanguage") String originalLanguage,
            @RequestPart("targetLanguage") String targetLanguage,
            @RequestPart("title") String title,
            @RequestPart(value = "description", required = false) String description,
            @RequestPart("projectType") String projectType
    ) {
        String userId = SecurityContextHolder.getContext().getAuthentication().getName();

        /*
        stateStore.setState(userId,
                new ManualJobStateStore.JobState("processing", null));

        return manualProcessService.process(file, originalLanguage, targetLanguage, title, description, projectType);
        */
        // 상태 초기화
        stateStore.setState(userId,
                new ManualJobStateStore.JobState("processing", null));

        // 비동기 실행
        return manualProcessService.process(
                file, originalLanguage, targetLanguage, title, description, projectType
        );

    }


    @GetMapping("/status")
    public ResponseEntity<?> getStatus() {
        return manualProcessService.getStatus();
    }
}
