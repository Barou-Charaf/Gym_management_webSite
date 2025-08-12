// MembershipRepository.java
package com.salamgym.repository;

import com.salamgym.entity.Membership;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MembershipRepository extends JpaRepository<Membership, Long> {
}