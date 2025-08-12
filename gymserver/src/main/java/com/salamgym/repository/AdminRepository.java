// AdminRepository.java
package com.salamgym.repository;

import com.salamgym.entity.Admin;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AdminRepository extends JpaRepository<Admin, Long> {
}