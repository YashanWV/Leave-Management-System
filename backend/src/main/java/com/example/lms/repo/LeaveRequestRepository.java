package com.example.lms.repo;

import com.example.lms.model.LeaveRequest;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.Optional;

public interface LeaveRequestRepository extends JpaRepository<LeaveRequest, Long> {

    @Query("""
            SELECT COUNT(l) > 0
            FROM LeaveRequest l
            WHERE l.employee.username = :employeeUsername
              AND l.status = com.example.lms.model.LeaveStatus.APPROVED
              AND l.fromDate <= :toDate
              AND l.toDate >= :fromDate
            """)
    boolean existsApprovedOverlap(String employeeUsername, LocalDate fromDate, LocalDate toDate);

    @SuppressWarnings("null")
    @Override
    @EntityGraph(attributePaths = { "employee" })
    Page<LeaveRequest> findAll(Pageable pageable);

    @EntityGraph(attributePaths = { "employee" })
    @Query("""
            SELECT l FROM LeaveRequest l
            WHERE l.employee.username = :username
            """)
    Page<LeaveRequest> findByEmployeeUsername(@Param("username") String username, Pageable pageable);

    @SuppressWarnings("null")
    @EntityGraph(attributePaths = "employee")
    Optional<LeaveRequest> findById(Long id);

}
