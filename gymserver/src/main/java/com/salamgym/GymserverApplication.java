package com.salamgym;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
// import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class GymserverApplication {

	
	public static void main(String[] args) {
		SpringApplication.run(GymserverApplication.class, args);

	// 	 String hashFromDb = "$2a$10$EPBKCe0kBZDIvxyW3mPz8u7Tj4sbWS0OXc9xIFXjG9Kbcx3tQIx2W"; // paste the DB password hash
    // String attempt = "admin123";
	// System.out.println("the password maches ?:");
    // System.out.println(new BCryptPasswordEncoder().matches(attempt, hashFromDb));
	}

}

