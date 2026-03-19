package com.senseaition.backend.auth.dto;

import lombok.Data;

@Data
public class LoginRequest {
    private String loginId;
    private String password;
}
