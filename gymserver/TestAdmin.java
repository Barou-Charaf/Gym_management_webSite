import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

public class TestAdmin {
    public static void main(String[] args) {
        BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();
        String hashedPassword = encoder.encode("admin123");

        System.out.println("=== ADMIN USER CREATION SQL ===");
        System.out.println("-- Email: cber808@gmail.com");
        System.out.println("-- Password: admin123");
        System.out.println("-- Hashed Password: " + hashedPassword);
        System.out.println();
        System.out.println("-- SQL Statement:");
        System.out.println(
                "INSERT INTO user (first_name, last_name, email, password, phone_number, hidden_admin) VALUES (");
        System.out.println("  'Admin',");
        System.out.println("  'User',");
        System.out.println("  'cber808@gmail.com',");
        System.out.println("  '" + hashedPassword + "',");
        System.out.println("  NULL,");
        System.out.println("  1");
        System.out.println(");");
    }
}
