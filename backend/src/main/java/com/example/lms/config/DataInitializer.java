// package com.example.lms.config;

// import com.example.lms.model.AppUser;
// import com.example.lms.repo.AppUserRepository;
// import lombok.RequiredArgsConstructor;
// import org.springframework.boot.CommandLineRunner;
// import org.springframework.context.annotation.Configuration;
// import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

// @Configuration
// @RequiredArgsConstructor
// public class DataInitializer implements CommandLineRunner {

// private final AppUserRepository repo;
// private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();

// @Override
// public void run(String... args) {
// repo.findById("admin").orElseGet(() -> repo.save(AppUser.builder()
// .username("admin")
// .password(encoder.encode("admin123"))
// .role(AppUser.Role.ADMIN)
// .build()));
// repo.findById("employee").orElseGet(() -> repo.save(AppUser.builder()
// .username("employee")
// .password(encoder.encode("emp123"))
// .role(AppUser.Role.EMPLOYEE)
// .build()));
// }
// }
