package com.themotory.booking_service.repository;

import com.themotory.booking_service.entity.SupportMessage;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface SupportMessageRepository
        extends JpaRepository<SupportMessage, Long> {

    List<SupportMessage> findAllByOrderByCreatedAtDesc();

    List<SupportMessage> findByUserIdOrderByCreatedAtDesc(Long userId);
}