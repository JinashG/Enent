package com.enent;

import com.enent.models.User;
import com.enent.repositories.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;

@SpringBootApplication
public class EnentApplication {
    public static void main(String[] args) {
        SpringApplication.run(EnentApplication.class, args);
    }

    @Bean
    public CommandLineRunner dataLoader(UserRepository userRepository) {
        return args -> {
            if (userRepository.findByUserLoginId("admin").isEmpty()) {
                System.out.println("== SEEDING INITIAL ADMIN VIA JPA ==");
                String hash = org.mindrot.jbcrypt.BCrypt.hashpw("admin123", org.mindrot.jbcrypt.BCrypt.gensalt(8));

                User admin = new User();
                admin.setCustomerId("ADMIN-CUST-1");
                admin.setUserLoginId("admin");
                admin.setFullName("System Administrator");
                admin.setEmail("admin@enent.com");
                admin.setMobile("9999999999");
                admin.setPasswordHash(hash);
                admin.setUserType("admin");
                admin.setAccountStatus("Active");
                admin.setIsFirstLogin(true);

                userRepository.save(admin);
                System.out.println("== ADMIN SUCCESSFULLY SEEDED ==");
            }
        };
    }
}
