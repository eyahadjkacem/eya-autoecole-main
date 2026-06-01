package com.autoecole.config;

import com.autoecole.security.JwtAuthenticationEntryPoint;
import com.autoecole.security.JwtAuthenticationFilter;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    private final JwtAuthenticationEntryPoint authEntryPoint;
    private final JwtAuthenticationFilter jwtAuthFilter;

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            .csrf(csrf -> csrf.disable())
            .exceptionHandling(ex -> ex.authenticationEntryPoint(authEntryPoint))
            .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth
                // Public endpoints
                .requestMatchers("/api/auth/**").permitAll()
                .requestMatchers("/v3/api-docs/**", "/swagger-ui/**", "/swagger-ui.html").permitAll()
                .requestMatchers("/h2-console/**").permitAll()
                // Employee management - Read for Secretaire (needs moniteur lists), write for Admin only
                .requestMatchers(HttpMethod.GET, "/api/employes/**").hasAnyRole("ADMIN", "SECRETAIRE")
                .requestMatchers("/api/employes/**").hasRole("ADMIN")
                // Student management - Profile for Eleve, all for Admin/Secretary
                .requestMatchers(HttpMethod.GET, "/api/eleves/me").hasRole("ELEVE")
                .requestMatchers(HttpMethod.GET, "/api/eleves/**").hasAnyRole("ADMIN", "SECRETAIRE", "MONITEUR")
                .requestMatchers("/api/eleves/**").hasAnyRole("ADMIN", "SECRETAIRE")
                // Vehicles - Admin
                .requestMatchers("/api/vehicules/**").hasAnyRole("ADMIN", "MONITEUR")
                // Payments
                .requestMatchers("/api/paiements/**").hasAnyRole("ADMIN", "SECRETAIRE", "ELEVE")
                // Inscriptions
                .requestMatchers("/api/inscriptions/**").hasAnyRole("ADMIN", "SECRETAIRE")
                // Contrats
                .requestMatchers("/api/contrats/**").authenticated()
                // Stats
                .requestMatchers("/api/stats/**").hasRole("ADMIN")
                // All other endpoints require authentication
                .anyRequest().authenticated()
            );

        // H2 console needs frames
        http.headers(headers -> headers.frameOptions(frame -> frame.sameOrigin()));

        http.addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration authConfig) throws Exception {
        return authConfig.getAuthenticationManager();
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
}
