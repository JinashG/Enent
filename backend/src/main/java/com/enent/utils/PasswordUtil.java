package com.enent.utils;

import org.mindrot.jbcrypt.BCrypt;

public class PasswordUtil {
    public static String hashPassword(String plainTextPassword) {
        // Lowered computational iterations (cost=10 to cost=8) for much faster logins
        return BCrypt.hashpw(plainTextPassword, BCrypt.gensalt(8));
    }

    public static boolean checkPassword(String plainTextPassword, String hashedPassword) {
        if (hashedPassword == null || plainTextPassword == null) {
            return false;
        }
        // Fallback for previously unhashed dummy data vs explicit new BCrypt hashes
        // (Java $2a$ vs Node $2b$)
        // Fallback for previously unhashed dummy data vs explicit new BCrypt hashes
        // (Java $2a$ vs Node $2b$)
        if (!hashedPassword.startsWith("$2a$") && !hashedPassword.startsWith("$2b$")
                && !hashedPassword.startsWith("$2y$")) {
            return plainTextPassword.equals(hashedPassword);
        }

        // Java's jBCrypt engine strictly rejects $2b$ and $2y$ prefixes due to legacy
        // hardcoding (throws 'Invalid salt revision')
        // It's perfectly safe to replace the identifier with $2a$ because the
        // cryptographic mechanism is identical.
        String javaCompatibleHash = hashedPassword.replaceFirst("^\\$2b\\$", "\\$2a\\$").replaceFirst("^\\$2y\\$",
                "\\$2a\\$");

        return BCrypt.checkpw(plainTextPassword, javaCompatibleHash);
    }
}
