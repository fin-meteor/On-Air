package com.senseaition.backend.auth.controller;

import com.senseaition.backend.auth.dto.LoginRequest;
import com.senseaition.backend.auth.dto.SignupRequest;
import com.senseaition.backend.auth.jwt.JwtTokenProvider;
import com.senseaition.backend.entity.UserEntity;
import com.senseaition.backend.repository.UserRepository;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
public class AuthController {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider jwtTokenProvider;

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest req, HttpServletResponse res){
        UserEntity user = userRepository.findByLoginId(req.getLoginId());

        if (user == null || !passwordEncoder.matches(req.getPassword(),user.getPassword())){
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Invalid credentials");
        }


        String userUuid = user.getUserId().toString();

        String accessToken = jwtTokenProvider.createAccessToken(userUuid);
        String refreshToken = jwtTokenProvider.createRefreshToken(userUuid);

        res.addCookie(createSecureCookie("access_token",accessToken, 15 * 60));
        res.addCookie(createSecureCookie("refresh_token", refreshToken, 7 * 24 * 60 * 60));

        return ResponseEntity.ok("Login success");
    }

    @PostMapping("/logout")
    public ResponseEntity<?> logout(HttpServletResponse res){
        ResponseCookie accessCookie = ResponseCookie.from("access_token", "")
                .httpOnly(true)
                .secure(true)
                .path("/")
                .maxAge(0) // 즉시 삭제
                .sameSite("Strict")
                .build();

        ResponseCookie refreshCookie = ResponseCookie.from("refresh_token", "")
                .httpOnly(true)
                .secure(true)
                .path("/")
                .maxAge(0)
                .sameSite("Strict")
                .build();

        res.addHeader("Set-Cookie",accessCookie.toString());
        res.addHeader("Set-Cookie",refreshCookie.toString());

        return ResponseEntity.ok("Logout success");
    }

    @PostMapping("/signup")
    public ResponseEntity<?> signup(@RequestBody SignupRequest req){
        if (userRepository.findByLoginId(req.getLoginId()) != null) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body("Already exists");
        }

        UserEntity userEntity = new UserEntity();
        userEntity.setLoginId(req.getLoginId());
        userEntity.setName(req.getName());
        userEntity.setPassword(passwordEncoder.encode(req.getPassword()));
        userRepository.save(userEntity);

        return ResponseEntity.ok("Signup success");
    }

    private Cookie createSecureCookie(String name, String value, int maxAgeSeconds){
        Cookie cookie = new Cookie(name,value);
        cookie.setHttpOnly(true);
        cookie.setSecure(true);
        cookie.setPath("/");
        cookie.setMaxAge(maxAgeSeconds);
        return cookie;
    }

    // For test
    @PostMapping("/refresh")
    public ResponseEntity<?> refresh(HttpServletRequest req, HttpServletResponse res) {
        String refreshToken = null;

        if(req.getCookies() != null){
            for(Cookie cookie:req.getCookies()){
                if("refresh_token".equals(cookie.getName())){
                    refreshToken = cookie.getValue();
                }
            }
        }

        if (refreshToken == null ||!jwtTokenProvider.validateToken(refreshToken)){
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Invalid refresh token");
        }

        String userId = jwtTokenProvider.getUserId(refreshToken);
        String newAccessToken = jwtTokenProvider.createAccessToken(userId);

        ResponseCookie newAccessCookie = ResponseCookie.from("access_token", newAccessToken)
                .httpOnly(true)
                .secure(true)
                .path("/")
                .maxAge(60 * 15)
                .sameSite("Strict")
                .build();

        res.addHeader("Set-Cookie", newAccessCookie.toString());

        return ResponseEntity.ok("Access token refreshed");
    }
}
