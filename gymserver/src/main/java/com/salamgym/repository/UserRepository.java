// UserRepository.java
package com.salamgym.repository;

import com.salamgym.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    @Query("SELECT u FROM User u WHERE u.email = :email")
    Optional<User> findByEmail(@Param("email") String email);
    
    // Method to find all users with the same email (for debugging)
    @Query("SELECT u FROM User u WHERE u.email = :email")
    java.util.List<User> findAllByEmail(@Param("email") String email);
}