package com.senseaition.backend.repository;

import com.senseaition.backend.entity.UserEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface UserRepository extends JpaRepository<UserEntity, UUID> {
    UserEntity findByLoginId(String loginId);
}
