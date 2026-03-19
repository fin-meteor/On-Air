package com.senseaition.backend.custom.controller;

import com.fasterxml.jackson.core.JsonProcessingException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.Resource;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.senseaition.backend.custom.dto.WorkflowExecuteRequest;
import com.senseaition.backend.custom.dto.WorkflowExecuteResponse;
import com.senseaition.backend.custom.dto.WorkflowSaveRequest;
import com.senseaition.backend.custom.dto.WorkflowSaveResponse;
import com.senseaition.backend.custom.service.WorkflowService;
import lombok.RequiredArgsConstructor;
import lombok.Setter;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.*;
import org.springframework.http.client.MultipartBodyBuilder;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.util.MultiValueMap;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Map;
import java.util.Objects;

@Slf4j
@RestController
@RequestMapping("/workflows")
@RequiredArgsConstructor
public class CustomController {

    @Autowired
    private ObjectMapper objectMapper;

    private final WorkflowService workflowService;

    @PostMapping(value = "/execute", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> executeWorkflow(
            @RequestPart("workflow") String workflowJson,
            @RequestPart("file") MultipartFile file
    ) throws Exception {

        String userIdStr = SecurityContextHolder.getContext().getAuthentication().getName();

        ObjectMapper mapper = new ObjectMapper();
        WorkflowExecuteRequest req = mapper.readValue(workflowJson, WorkflowExecuteRequest.class);

        // 실행
        WorkflowExecuteResponse workflowExecuteResponse = workflowService.execute(req, userIdStr, file);

        return ResponseEntity.ok(workflowExecuteResponse);
    }
    

    @PostMapping("/save")
    public ResponseEntity<WorkflowSaveResponse> saveWorkflow(
            @RequestBody WorkflowSaveRequest req
    ) {
        String userIdStr = SecurityContextHolder.getContext().getAuthentication().getName();

        String projectId = workflowService.saveWorkflow(req, userIdStr);

        return ResponseEntity.ok(
                WorkflowSaveResponse.builder()
                        .success(true)
                        .projectId(projectId)
                        .message("Workflow saved successfully.")
                        .build()
        );
    }
}
