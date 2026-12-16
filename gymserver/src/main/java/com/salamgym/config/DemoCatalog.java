package com.salamgym.config;

import com.salamgym.entity.*;
import com.salamgym.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;
import java.util.List;
import java.util.UUID;

/** Opt-in sample catalog. Existing records are never replaced. */
@Configuration
@ConditionalOnProperty(name = "app.demo-catalog", havingValue = "true")
public class DemoCatalog {
    @Bean
    CommandLineRunner seedDemoCatalog(EquipmentRepository equipment, ProductRepository products,
                                     CoachRepository coaches, PasswordEncoder encoder) {
        return args -> {
            String[][] gear = {
                {"Demo · Dumbbell station", "Strength", "A versatile free-weight station for progressive strength training.", "photo-1583454110551-21f2fa2afe61"},
                {"Demo · Cardio studio", "Cardio", "Build endurance at your pace with a dedicated cardio area.", "photo-1534438327276-14e5300c3a48"},
                {"Demo · Functional training zone", "Functional", "Room for movement, mobility and full-body workouts.", "photo-1517836357463-d25dfeac3438"}
            };
            for (String[] row : gear) {
                if (equipment.findAll().stream().anyMatch(e -> row[0].equals(e.getName()))) continue;
                Equipment e = new Equipment(); e.setName(row[0]); e.setCategory(row[1]); e.setDescription(row[2]);
                e.setImageUrl(image(row[3])); e.setStatus("available"); e.setEquipmentCondition("new"); equipment.save(e);
            }
            String[][] goods = {
                {"Demo · Training shoes", "Footwear", "Lightweight training shoes for everyday movement.", "photo-1542291026-7eec264c27ff", "399"},
                {"Demo · Essential training tee", "Apparel", "A comfortable everyday layer for your training routine.", "photo-1521572163474-6864f9cf17ab", "149"},
                {"Demo · Gym backpack", "Accessories", "Keep your training essentials together on the go.", "photo-1553062407-98eeb64c6a62", "249"}
            };
            for (String[] row : goods) {
                if (products.findAll().stream().anyMatch(p -> row[0].equals(p.getName()))) continue;
                Product p = new Product(); p.setName(row[0]); p.setCategory(row[1]); p.setDescription(row[2]+" Sample catalog item, not available for purchase.");
                p.setPrice(Double.parseDouble(row[4])); p.setQuantity(0); p.setStatus("published"); p.setImageUrls(List.of(image(row[3]))); products.save(p);
            }
            String[][] team = {{"Amine", "Strength", "photo-1534438327276-14e5300c3a48"}, {"Sara", "Mobility", "photo-1517836357463-d25dfeac3438"}, {"Youssef", "Functional", "photo-1583454110551-21f2fa2afe61"}};
            for (String[] row : team) {
                String email = "demo."+row[0].toLowerCase()+"@example.invalid";
                if (coaches.findByEmail(email).isPresent()) continue;
                Coach c = new Coach(); c.setFirstName(row[0]); c.setLastName("(Demo)"); c.setEmail(email);
                c.setPassword(encoder.encode(UUID.randomUUID().toString())); c.setActive(true); c.setAcceptNewClients(true);
                c.setSpecialties(row[1]); c.setBio("Sample trainer profile for exploring the platform. This is a fictional coach for local demonstration only.");
                c.setProfilePictureUrl(image(row[2])); coaches.save(c);
            }
        };
    }
    private static String image(String id) { return "https://images.unsplash.com/"+id+"?auto=format&fit=crop&w=900&q=80"; }
}
