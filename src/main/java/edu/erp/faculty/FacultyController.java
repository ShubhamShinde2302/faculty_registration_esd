package edu.erp.faculty;

import java.io.IOException;
import java.util.*;
import org.springframework.http.*;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.core.oidc.user.OidcUser;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api")
class FacultyController {
    private final Catalog catalog;
    private final Registration registration;
    FacultyController(Catalog catalog,Registration registration) { this.catalog=catalog; this.registration=registration; }

    @GetMapping("/session") Map<String,Object> session(Authentication auth,CsrfToken token) {
        boolean admin=auth.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        return Map.of("email",auth.getPrincipal() instanceof OidcUser oidc ? oidc.getEmail() : auth.getName(),"admin",admin,"csrf",token.getToken(),"header",token.getHeaderName());
    }
    @GetMapping("/catalog") Map<String,Object> catalog() {
        return Map.of("departments",catalog.departments(),"courses",catalog.courses().values());
    }
    @PostMapping(value="/faculty",consumes=MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    Map<String,Long> register(@RequestParam("firstName") String firstName,@RequestParam("lastName") String lastName,@RequestParam("email") String email,
        @RequestParam("title") String title,@RequestParam("department") int department,@RequestParam("courseIds") List<Integer> courseIds,
        @RequestParam("photograph") MultipartFile photograph) throws IOException {
        return Map.of("employeeId",registration.register(firstName,lastName,email,title,department,courseIds,photograph));
    }
}
