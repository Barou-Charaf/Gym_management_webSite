package com.salamgym.repository;

import com.salamgym.entity.Equipment;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface EquipmentRepository extends JpaRepository<Equipment, Long> {
    List<Equipment> findByCategoryIgnoreCase(String category);

    List<Equipment> findByNameContainingIgnoreCase(String name);

    List<Equipment> findByStatusIgnoreCase(String status);

    List<Equipment> findByConditionIgnoreCase(String condition);
}
