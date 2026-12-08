package edu.erp.faculty;

import java.util.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.*;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.core.authority.*;
import org.springframework.security.oauth2.core.oidc.user.OidcUserAuthority;
import org.springframework.security.core.authority.mapping.GrantedAuthoritiesMapper;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.util.matcher.AntPathRequestMatcher;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;

@Configuration
class Security {
    @org.springframework.web.bind.annotation.RestController
    @Profile("!demo")
    static class GoogleLogin {
        @org.springframework.web.bind.annotation.GetMapping("/api/sign-in")
        Map<String, String> signIn() { return Map.of("mode", "google"); }
    }

    @Bean @Profile("!demo") GrantedAuthoritiesMapper roles(@Value("${faculty.admin-email}") String admin) {
        return original -> {
            var mapped = new ArrayList<org.springframework.security.core.GrantedAuthority>(original);
            for (var authority : original) {
                if (authority instanceof OidcUserAuthority oidc &&
                    Boolean.TRUE.equals(oidc.getIdToken().getEmailVerified()) &&
                    admin.trim().equalsIgnoreCase(oidc.getIdToken().getEmail())) {
                    mapped.add(new SimpleGrantedAuthority("ROLE_ADMIN"));
                }
            }
            mapped.add(new SimpleGrantedAuthority("ROLE_USER"));
            return mapped;
        };
    }

    static HttpSecurity common(HttpSecurity http) throws Exception {
        return http.authorizeHttpRequests(a -> a
            .requestMatchers("/", "/index.html","/app.js","/style.css","/error","/api/sign-in","/oauth2/**","/login/**").permitAll()
            .requestMatchers(HttpMethod.POST,"/api/faculty").hasRole("ADMIN")
            .requestMatchers(HttpMethod.GET,"/api/session","/api/catalog").authenticated()
            .anyRequest().denyAll())
            .exceptionHandling(e -> e.defaultAuthenticationEntryPointFor(
                (req,res,ex) -> apiError(res,401,"Sign in to continue."),new AntPathRequestMatcher("/api/**"))
                .accessDeniedHandler((req,res,ex) -> apiError(res,403,"Access denied or session token expired.")))
            .logout(l -> l.logoutSuccessUrl("/"));
    }

    private static void apiError(HttpServletResponse response,int status,String message) throws IOException {
        response.setStatus(status);
        response.setContentType("application/json;charset=UTF-8");
        response.getWriter().write("{\"message\":\""+message+"\"}");
    }

    @Bean @Profile("!demo")
    SecurityFilterChain google(HttpSecurity http, GrantedAuthoritiesMapper roles) throws Exception {
        return common(http).oauth2Login(o -> o.userInfoEndpoint(u -> u.userAuthoritiesMapper(roles))
                .defaultSuccessUrl("/",true).failureUrl("/?login=failed")).build();
    }
}
