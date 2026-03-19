package com.senseaition.backend.auth.jwt;

import com.senseaition.backend.auth.service.CustomUserDetailsService;
import io.jsonwebtoken.ExpiredJwtException;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseCookie;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Arrays;

@Component
@RequiredArgsConstructor
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtTokenProvider jwtTokenProvider;
    private final CustomUserDetailsService userDetailsService;

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {

        String accessToken = extractCookie(request, "access_token");
        String refreshToken = extractCookie(request, "refresh_token");

        try {
            if (accessToken != null && jwtTokenProvider.validateToken(accessToken)) {
                setAuthentication(jwtTokenProvider.getUserId(accessToken));
            }
        } catch (ExpiredJwtException ex) {
            if (refreshToken != null && jwtTokenProvider.validateToken(refreshToken)) {
                String userId = jwtTokenProvider.getUserId(refreshToken);

                String newAccessToken = jwtTokenProvider.createAccessToken(userId);

                ResponseCookie newAccessCookie = ResponseCookie.from("access_token", newAccessToken)
                        .httpOnly(true)
                        .secure(true)
                        .path("/")
                        .maxAge(60 * 15)
                        .sameSite("Strict")
                        .build();

                response.addHeader("Set-Cookie", newAccessCookie.toString());

                setAuthentication(userId);
            }
        }

        chain.doFilter(request, response);
    }

    private void setAuthentication(String userId) {
        UserDetails userDetails = userDetailsService.loadUserByUsername(userId);
        UsernamePasswordAuthenticationToken authentication =
                new UsernamePasswordAuthenticationToken(userDetails, null, userDetails.getAuthorities());
        SecurityContextHolder.getContext().setAuthentication(authentication);
    }

    private String extractCookie(HttpServletRequest request, String name) {
        if (request.getCookies() == null) return null;
        return Arrays.stream(request.getCookies())
                .filter(c -> name.equals(c.getName()))
                .map(Cookie::getValue)
                .findFirst()
                .orElse(null);
    }

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        String path = request.getRequestURI();
        return path.startsWith("/auth/")
                || path.startsWith("/ai/");
    }
}
