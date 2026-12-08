package edu.erp.faculty;

import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.nio.file.*;
import java.util.*;
import javax.imageio.ImageIO;
import org.junit.jupiter.api.*;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.*;
import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest(properties={"GOOGLE_CLIENT_ID=test","GOOGLE_CLIENT_SECRET=test","ADMIN_EMAIL=admin@example.org"})
@AutoConfigureMockMvc
class RegistrationTest {
    @TempDir static Path dir;
    @DynamicPropertySource static void settings(DynamicPropertyRegistry p) {
        p.add("spring.datasource.url",()->"jdbc:sqlite:"+dir.resolve("test.db")+"?foreign_keys=on");
        p.add("faculty.photo-dir",()->dir.resolve("photos").toString());
    }
    @Autowired MockMvc mvc;
    @Autowired JdbcTemplate db;
    @Autowired org.springframework.security.core.authority.mapping.GrantedAuthoritiesMapper roles;
    @Test void rolesRequireVerifiedConfiguredEmail() {
        for(boolean verified : List.of(false,true)) for(String email : List.of("admin@example.org","student@example.org")) {
            var token=org.springframework.security.oauth2.core.oidc.OidcIdToken.withTokenValue("test")
                .subject("user").claim("email",email).claim("email_verified",verified).build();
            var granted=roles.mapAuthorities(List.of(new org.springframework.security.oauth2.core.oidc.user.OidcUserAuthority(token,null)));
            assertEquals(verified && email.startsWith("admin"),granted.contains(new SimpleGrantedAuthority("ROLE_ADMIN")));
        }
    }
    byte[] png() throws Exception {
        var stream=new ByteArrayOutputStream();
        ImageIO.write(new BufferedImage(2,2,BufferedImage.TYPE_INT_RGB),"png",stream);
        return stream.toByteArray();
    }
    RequestBuilder submit(String role,String email,byte[] image,String... ids) {
        return multipart("/api/faculty").file(new MockMultipartFile("photograph","pic.png","image/png",image))
            .param("firstName","Asha").param("lastName","Rao").param("title","Professor")
            .param("department","1").param("email",email).param("courseIds",ids)
            .with(oidcLogin().authorities(new SimpleGrantedAuthority(role))).with(csrf());
    }
    @Test void registrationAndRejections() throws Exception {
        var photo=png(); String admin="ROLE_ADMIN", mail="a@example.org";
        mvc.perform(get("/api/catalog")).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/catalog").with(oidcLogin())).andExpect(status().isOk());
        mvc.perform(submit("ROLE_USER",mail,photo,"1")).andExpect(status().isForbidden());
        mvc.perform(post("/api/faculty").with(oidcLogin().authorities(new SimpleGrantedAuthority(admin))))
            .andExpect(status().isForbidden());
        mvc.perform(submit(admin,mail,photo,"1","2")).andExpect(status().isConflict());
        mvc.perform(submit(admin,mail,photo,"1","4")).andExpect(status().isConflict());
        mvc.perform(submit(admin,mail,photo,"99")).andExpect(status().isBadRequest());
        mvc.perform(submit(admin,mail,photo,"1","1")).andExpect(status().isBadRequest());
        mvc.perform(submit(admin,mail,new byte[]{1,2},"1")).andExpect(status().isBadRequest());
        assertEquals(0,db.queryForObject("SELECT COUNT(*) FROM Employees",Integer.class));
        mvc.perform(submit(admin,mail,photo,"1","3","5")).andExpect(status().isCreated()).andExpect(jsonPath("$.employeeId").isNumber());
        mvc.perform(submit(admin,"A@EXAMPLE.ORG",photo,"3")).andExpect(status().isConflict());
        assertEquals(3,db.queryForObject("SELECT COUNT(*) FROM Faculty_Courses",Integer.class));
        String path=db.queryForObject("SELECT photograph_path FROM Employees",String.class);
        assertTrue(Files.isRegularFile(dir.resolve("photos").resolve(path)));
        try(var files=Files.list(dir.resolve("photos"))) { assertEquals(1,files.count()); }
    }
}
