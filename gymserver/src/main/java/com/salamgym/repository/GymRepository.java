// GymRepository.java
package com.salamgym.repository;

import com.salamgym.entity.Gym;
import org.springframework.data.jpa.repository.JpaRepository;

public interface GymRepository extends JpaRepository<Gym, Long> {
}