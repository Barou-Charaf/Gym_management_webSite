package com.salamgym.service;

import com.salamgym.entity.Membership;
import com.salamgym.repository.MembershipRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;

@Service
public class MembershipService {

    private final MembershipRepository membershipRepository;

    public MembershipService(MembershipRepository membershipRepository) {
        this.membershipRepository = membershipRepository;
    }

    public Membership renewMembership(Membership membership, int days) {
        membership.setStartDate(LocalDate.now());
        membership.setEndDate(LocalDate.now().plusDays(days));
        return membershipRepository.save(membership);
    }
}
