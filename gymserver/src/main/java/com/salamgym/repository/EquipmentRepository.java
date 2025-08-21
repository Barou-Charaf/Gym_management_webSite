package com.salamgym.repository;

import com.salamgym.entity.Equipment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface EquipmentRepository extends JpaRepository<Equipment, Long> {
    List<Equipment> findByCategoryIgnoreCase(String category);

    List<Equipment> findByNameContainingIgnoreCase(String name);

    List<Equipment> findByStatusIgnoreCase(String status);

    @Query("SELECT e FROM Equipment e WHERE e.equipmentCondition = :condition")
    List<Equipment> findByEquipmentConditionIgnoreCase(@Param("condition") String condition);
}
