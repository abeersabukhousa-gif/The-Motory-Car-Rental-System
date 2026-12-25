package com.themotory.booking_service.controller;

import com.themotory.booking_service.entity.SupportMessage;
import com.themotory.booking_service.service.SupportMessageService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/support")
public class SupportMessageController {

    private final SupportMessageService supportMessageService;

    public SupportMessageController(
            SupportMessageService supportMessageService) {
        this.supportMessageService = supportMessageService;
    }

    @PostMapping
    public ResponseEntity<SupportMessage> createMessage(
            @RequestBody SupportMessage message,
            Authentication authentication) {

        Long userId = getAuthenticatedUserId(authentication);

        SupportMessage savedMessage =
                supportMessageService.createMessage(message, userId);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(savedMessage);
    }

    @GetMapping("/mine")
    public List<SupportMessage> getMyMessages(
            Authentication authentication) {

        Long userId = getAuthenticatedUserId(authentication);

        return supportMessageService.getMessagesByUser(userId);
    }

    @GetMapping
    public List<SupportMessage> getAllMessages() {
        return supportMessageService.getAllMessages();
    }

    private Long getAuthenticatedUserId(Authentication authentication) {

        if (authentication == null
                || !(authentication.getPrincipal() instanceof Number)) {

            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "User authentication is required"
            );
        }

        return ((Number) authentication.getPrincipal()).longValue();
    }
}