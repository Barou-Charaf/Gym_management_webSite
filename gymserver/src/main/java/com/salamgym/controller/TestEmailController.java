package com.salamgym.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import com.salamgym.service.EmailService;

@RestController
@RequestMapping("/api")
public class TestEmailController {

    @Autowired
    private EmailService emailService;

    @GetMapping("/test-email")
    public String sendTestEmail() {
       try{ 
        emailService.sendEmail(
            "snavs707@gmail.com", // mets ton email ici pour tester
            "Test Email",
            "<body><h1>Hello !</h1><p>Ceci est un test d'envoi d'email.(cber was here )</p></body>"
        );
        return "Email envoyé avec succès !";
    }catch(Exception e){
        e.printStackTrace();
        return "Échec de l'envoi de l'email: " + e.getMessage();
    }
}
}
