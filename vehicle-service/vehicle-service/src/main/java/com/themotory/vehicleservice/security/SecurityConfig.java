package com.themotory.vehicleservice.security;

import jakarta.servlet.http.HttpServletResponse;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Bean
    public SecurityFilterChain securityFilterChain(
            HttpSecurity http,
            JwtService jwtService) throws Exception {

        JwtAuthenticationFilter jwtFilter =
                new JwtAuthenticationFilter(jwtService);

        http
            // Disable CSRF because this service uses JWT.
            .csrf(csrf -> csrf.disable())

            // Do not create HTTP sessions.
            .sessionManagement(session -> session
                .sessionCreationPolicy(SessionCreationPolicy.STATELESS)
            )

            // Configure unauthorized and forbidden responses.
            .exceptionHandling(exceptions -> exceptions

                .authenticationEntryPoint((request, response, exception) -> {
                    response.sendError(
                        HttpServletResponse.SC_UNAUTHORIZED,
                        "Authentication required."
                    );
                })

                .accessDeniedHandler((request, response, exception) -> {
                    response.sendError(
                        HttpServletResponse.SC_FORBIDDEN,
                        "You do not have permission to perform this action."
                    );
                })
            )

            // Configure permissions.
            .authorizeHttpRequests(auth -> auth

                // Allow browser preflight requests.
                .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()

                // Everyone can view vehicles.
                .requestMatchers(
                    HttpMethod.GET,
                    "/api/vehicles",
                    "/api/vehicles/**"
                ).permitAll()

                // Only ADMIN can add vehicles.
                .requestMatchers(
                    HttpMethod.POST,
                    "/api/vehicles",
                    "/api/vehicles/**"
                ).hasRole("ADMIN")

                // Only ADMIN can update vehicles.
                .requestMatchers(
                    HttpMethod.PUT,
                    "/api/vehicles",
                    "/api/vehicles/**"
                ).hasRole("ADMIN")

                // Only ADMIN can delete vehicles.
                .requestMatchers(
                    HttpMethod.DELETE,
                    "/api/vehicles",
                    "/api/vehicles/**"
                ).hasRole("ADMIN")

                // Reject other endpoints unless explicitly configured.
                .anyRequest().denyAll()
            )

            // Validate JWT before processing the request.
            .addFilterBefore(
                jwtFilter,
                UsernamePasswordAuthenticationFilter.class
            );

        return http.build();
    }
}