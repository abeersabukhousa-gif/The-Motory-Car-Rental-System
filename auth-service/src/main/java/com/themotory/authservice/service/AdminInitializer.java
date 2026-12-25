package com.themotory.authservice.service;

import com.themotory.authservice.entity.Role;
import com.themotory.authservice.entity.User;
import com.themotory.authservice.repository.UserRepository;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@Component
public class AdminInitializer implements CommandLineRunner {

    private static final Logger logger =
            LoggerFactory.getLogger(AdminInitializer.class);

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${ADMIN_NAME:}")
    private String adminName;

    @Value("${ADMIN_EMAIL:}")
    private String adminEmail;

    @Value("${ADMIN_PASSWORD:}")
    private String adminPassword;

    public AdminInitializer(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder) {

        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {

        // Check administrator configuration.
        if (adminName.isBlank()
                || adminEmail.isBlank()
                || adminPassword.isBlank()) {

            logger.warn(
                    "Admin account configuration is missing."
            );

            return;
        }

        String email = adminEmail.trim().toLowerCase();

        // Check whether the account already exists.
        userRepository.findByEmail(email).ifPresentOrElse(

            existingUser -> {

                if (existingUser.getRole() != Role.ADMIN) {
                    throw new IllegalStateException(
                            "Admin email already belongs to a non-admin account."
                    );
                }

                logger.info("Admin account already exists.");

            },

            () -> {

                User admin = new User(
                        adminName.trim(),
                        email,
                        passwordEncoder.encode(adminPassword),
                        Role.ADMIN
                );

                userRepository.save(admin);

                logger.info("Admin account created successfully.");
            }
        );
    }
}