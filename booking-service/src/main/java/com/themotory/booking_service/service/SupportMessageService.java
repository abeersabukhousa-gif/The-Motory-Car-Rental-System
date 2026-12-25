package com.themotory.booking_service.service;

import com.themotory.booking_service.entity.SupportMessage;
import com.themotory.booking_service.repository.SupportMessageRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Set;

@Service
public class SupportMessageService {

    private final SupportMessageRepository repository;

    private static final Set<String> ALLOWED_TYPES = Set.of(
            "COMMENT",
            "COMPLAINT",
            "SUGGESTION",
            "QUESTION"
    );

    public SupportMessageService(SupportMessageRepository repository) {
        this.repository = repository;
    }

    public SupportMessage createMessage(
            SupportMessage message,
            Long userId) {

        if (message.getType() == null
                || !ALLOWED_TYPES.contains(message.getType())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid message type"
            );
        }

        if (message.getSubject() == null
                || message.getSubject().isBlank()
                || message.getSubject().length() > 150) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Subject is required and must not exceed 150 characters"
            );
        }

        if (message.getMessage() == null
                || message.getMessage().isBlank()
                || message.getMessage().length() > 2000) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Message is required and must not exceed 2000 characters"
            );
        }

        message.setId(null);
        message.setUserId(userId);
        message.setStatus("NEW");

        return repository.save(message);
    }

    public List<SupportMessage> getAllMessages() {
        return repository.findAllByOrderByCreatedAtDesc();
    }

    public List<SupportMessage> getMessagesByUser(Long userId) {
        return repository.findByUserIdOrderByCreatedAtDesc(userId);
    }
}