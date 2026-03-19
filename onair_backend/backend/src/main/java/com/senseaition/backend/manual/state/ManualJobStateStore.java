package com.senseaition.backend.manual.state;

import org.springframework.stereotype.Component;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Component
public class ManualJobStateStore {

    private final Map<String, JobState> stateMap = new ConcurrentHashMap<>();

    // userId 기준으로 저장
    public void setState(String userId, JobState state) {
        stateMap.put(userId, state);
    }

    public JobState getState(String userId) {
        return stateMap.get(userId);
    }

    public boolean exists(String userId) {
        return stateMap.containsKey(userId);
    }

    public record JobState(String status, String error) {}
}

