package edu.erp.faculty;

import org.springframework.context.annotation.*;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.provisioning.InMemoryUserDetailsManager;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@Configuration
@Profile("demo")
class DemoSecurity {
    @Bean InMemoryUserDetailsManager demoUsers() {
        var users = User.builder().password("{noop}local-demo");
        return new InMemoryUserDetailsManager(
            users.username("admin@example.test").roles("ADMIN", "USER").build(),
            users.username("reader@example.test").roles("USER").build());
    }

    @Bean SecurityFilterChain demo(HttpSecurity http) throws Exception {
        return Security.common(http).formLogin(login -> login.loginPage("/")
            .loginProcessingUrl("/login").defaultSuccessUrl("/", true)
            .failureUrl("/?login=failed").permitAll()).build();
    }

    @RestController
    @Profile("demo")
    static class DemoLogin {
        @GetMapping("/api/sign-in")
        Map<String, String> signIn(CsrfToken csrf) {
            return Map.of("mode", "demo", "name", csrf.getParameterName(), "token", csrf.getToken());
        }
    }
}
