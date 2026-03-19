package com.senseaition.backend.dashboard.controller;

import com.senseaition.backend.dashboard.dto.*;
import com.senseaition.backend.dashboard.service.DashboardService;
import com.senseaition.backend.entity.ProjectEntity;
import com.senseaition.backend.repository.ProjectRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final ProjectRepository projectRepository;
    private final DashboardService dashboardService;

    @GetMapping("/project")
    public ResponseEntity<?> getDashboardProjects() {

        String userIdStr = SecurityContextHolder.getContext().getAuthentication().getName();
        UUID userId = UUID.fromString(userIdStr);

        List<ProjectEntity> projects = projectRepository.findAllByUserUserId(userId);

        List<Map<String, Object>> projectList = projects.stream().map(p -> {
            Map<String, Object> map = new HashMap<>();
            map.put("projectId", p.getProjectId());
            map.put("title", p.getTitle());
            map.put("description", p.getDescription());
            map.put("projectType", p.getProjectType());
            map.put("createdAt", p.getCreatedAt());
            map.put("updatedAt", p.getUpdatedAt());
            return map;
        }).toList();

        Map<String, Object> response = new HashMap<>();
        response.put("projects", projectList);

        return ResponseEntity.ok(response);
    }

    @PostMapping("/project/edit")
    public ResponseEntity<ProjectEditResponse> editProject(@RequestBody ProjectEditRequest req){
        List<WorkflowDto> workflows = dashboardService.getWorkflowsByProjectId(req.getProject_id());
        ProjectEditResponse res = ProjectEditResponse.builder()
                .status("ok")
                .workflows(workflows)
                .build();

        return ResponseEntity.ok(res);
    }

    @PatchMapping("/project/namechange")
    public ResponseEntity<?> namechangeProject(@RequestBody ProjectNamechangeRequest req){
        dashboardService.changeProjectName(req);
        return ResponseEntity.ok(Map.of("status","ok"));
    }

    @DeleteMapping("/project/delete")
    public ResponseEntity<?> deleteProject(@RequestBody ProjectDeleteRequest req){
        dashboardService.deleteProject(req);
        return ResponseEntity.ok(Map.of("status","ok"));
    }

}
