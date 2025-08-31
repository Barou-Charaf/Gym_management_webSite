package com.salamgym.util;

import com.salamgym.entity.Admin;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

public class CreateAdmin {
    public static void main(String[] args) {
        // Create BCrypt encoder
        BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();

        // Create admin object
        Admin admin = new Admin();
        admin.setFirstName("Admin");
        admin.setLastName("User");
        admin.setEmail("cber808@gmail.com");
        admin.setPassword(encoder.encode("admin123"));
        admin.setPhoneNumber(null);
        admin.setHiddenAdmin(true);

        // Print the SQL insert statement
        System.out.println("-- SQL to create admin user:");
        System.out.println(
                "INSERT INTO user (first_name, last_name, email, password, phone_number, hidden_admin) VALUES (");
        System.out.println("  '" + admin.getFirstName() + "',");
        System.out.println("  '" + admin.getLastName() + "',");
        System.out.println("  '" + admin.getEmail() + "',");
        System.out.println("  '" + admin.getPassword() + "',");
        System.out.println("  " + (admin.getPhoneNumber() == null ? "NULL" : "'" + admin.getPhoneNumber() + "'") + ",");
        System.out.println("  " + (admin.isHiddenAdmin() ? "1" : "0"));
        System.out.println(");");

        System.out.println("\n-- Login credentials:");
        System.out.println("Email: " + admin.getEmail());
        System.out.println("Password: admin123");
    }
}
