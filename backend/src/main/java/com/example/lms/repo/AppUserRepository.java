package com.example.lms.repo;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.lms.model.AppUser;

public interface AppUserRepository extends JpaRepository<AppUser, String> {

}
