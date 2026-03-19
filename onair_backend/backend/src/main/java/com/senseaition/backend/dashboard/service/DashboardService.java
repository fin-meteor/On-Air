package com.senseaition.backend.dashboard.service;

import com.senseaition.backend.dashboard.dto.ProjectDeleteRequest;
import com.senseaition.backend.dashboard.dto.ProjectNamechangeRequest;
import com.senseaition.backend.dashboard.dto.WorkflowDto;
import com.senseaition.backend.entity.ProjectEntity;
import com.senseaition.backend.entity.WorkflowEntity;
import com.senseaition.backend.repository.ProjectRepository;
import com.senseaition.backend.repository.WorkflowRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class DashboardService {

    private final ProjectRepository projectRepository;
    private final WorkflowRepository workflowRepository;

    public void changeProjectName(ProjectNamechangeRequest req) {

        UUID projectId = UUID.fromString(req.getProject_id());

        // 1. 프로젝트 조회
        ProjectEntity project = projectRepository.findById(projectId)
                .orElseThrow(() -> new RuntimeException("Project not found"));

        // 2. title 유효성 체크
        if (req.getTitle() == null || req.getTitle().isBlank()) {
            throw new RuntimeException("Title cannot be empty");
        }

        // 3. 프로젝트 이름 변경
        project.setTitle(req.getTitle());
        project.setUpdatedAt(LocalDateTime.now());

        // 4. 저장
        projectRepository.save(project);
    }

    public void deleteProject(ProjectDeleteRequest req){

        UUID projectId = UUID.fromString(req.getProject_id());

        ProjectEntity project = projectRepository.findById(projectId)
                .orElseThrow(() -> new RuntimeException("Project not found"));

        projectRepository.delete(project);
    }

    public List<WorkflowDto> getWorkflowsByProjectId(String projectIdStr) {

        UUID projectId = UUID.fromString(projectIdStr);

        List<WorkflowEntity> list = workflowRepository.findAllByProjectId(projectId);

        return list.stream()
                .map(w -> WorkflowDto.builder()
                        .workflow_id(w.getWorkflowId().toString())
                        .node_id(w.getNodeId())
                        .type(w.getType())
                        .position_x(w.getPositionX())
                        .position_y(w.getPositionY())
                        .target(w.getTarget())
                        .memo(w.getMemo())
                        .build()
                ).toList();
    }
}
