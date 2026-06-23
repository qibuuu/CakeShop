package com.cakeshop;

import com.cakeshop.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;
import org.springframework.scheduling.annotation.EnableAsync;
import org.springframework.security.crypto.password.PasswordEncoder;

@SpringBootApplication
@EnableJpaAuditing
@EnableAsync
public class CakeShopApplication {

    public static void main(String[] args) {
        SpringApplication.run(CakeShopApplication.class, args);
    }

    @Bean
    public CommandLineRunner initAdminPassword(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        return args -> {
            userRepository.findByEmail("admin@cakeshop.com").ifPresent(user -> {
                user.setPasswordHash(passwordEncoder.encode("Admin@123"));
                userRepository.save(user);
                System.out.println("====== RESET ADMIN PASSWORD TO 'Admin@123' SUCCESS ======");
            });
        };
    }
}
