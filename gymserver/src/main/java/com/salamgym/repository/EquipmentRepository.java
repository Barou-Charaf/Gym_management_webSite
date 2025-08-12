// EquipmentRepository.java - Now matches the gym relationship in Equipment entity
package com.salamgym.repository;

import com.salamgym.entity.Equipment;
import com.salamgym.entity.Gym;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface EquipmentRepository extends JpaRepository<Equipment, Long> {
    List<Equipment> findByGym(Gym gym);
    List<Equipment> findByCategory(String category);
    List<Equipment> findByStatus(String status);
}