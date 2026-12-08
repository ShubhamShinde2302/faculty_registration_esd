package edu.erp.faculty;

import java.io.*;
import java.nio.file.*;
import java.util.*;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

@Service
class Registration {
    private final Catalog catalog;
    private final Photos photos;
    private final TransactionTemplate transactions;
    private final JdbcTemplate db;
    Registration(Catalog catalog, Photos photos, TransactionTemplate transactions, JdbcTemplate db) {
        this.db = db;
        this.catalog=catalog; this.photos=photos; this.transactions=transactions;
    }
    static String field(String value,String label,int max) {
        String trimmed=value==null ? "" : value.strip();
        if(trimmed.isBlank() || trimmed.length()>max || trimmed.chars().anyMatch(Character::isISOControl))
            throw new IllegalArgumentException("Enter a valid "+label+" (maximum "+max+" characters).");
        return trimmed;
    }
    long register(String first,String last,String email,String title,int department,List<Integer> ids,MultipartFile file) throws IOException {
        String f=field(first,"first name",80), l=field(last,"last name",80);
        String address=field(email,"email",254).toLowerCase(Locale.ROOT), rank=field(title,"title",80);
        if(!address.matches("[^\\s@]+@[^\\s@]+\\.[^\\s@]+")) throw new IllegalArgumentException("Enter a valid email address.");
        if(ids==null || ids.isEmpty() || ids.size()>1000 || ids.contains(null) || new HashSet<>(ids).size()!=ids.size()) throw new IllegalArgumentException("Select one or more distinct courses.");
        var image=photos.decode(file);
        Path photo=photos.save(image);
        try {
            return transactions.execute(status -> {
                if(db.queryForObject("SELECT COUNT(*) FROM Departments WHERE department_id=?",Integer.class,department)==0)
                    throw new IllegalArgumentException("Choose an existing department.");
                if(db.queryForObject("SELECT COUNT(*) FROM Employees WHERE email=?",Integer.class,address)>0)
                    throw new ResponseStatusException(HttpStatus.CONFLICT,"A faculty member already uses this email.");
                var offerings=catalog.courses();
                List<Course> selected=new ArrayList<>();
                for(Integer id:ids) {
                    var course=offerings.get(id);
                    if(course==null || course.meetings().isEmpty()) throw new IllegalArgumentException("Choose courses with published schedules.");
                    for(var previous:selected) if(course.overlaps(previous))
                        throw new ResponseStatusException(HttpStatus.CONFLICT,course.code()+" overlaps "+previous.code()+".");
                    selected.add(course);
                }
                db.update("INSERT INTO Employees(first_name,last_name,email,title,department,photograph_path) VALUES(?,?,?,?,?,?)",
                    f,l,address,rank,department,photo.getFileName().toString());
                long employee=db.queryForObject("SELECT last_insert_rowid()",Long.class);
                for(int course:ids) db.update("INSERT INTO Faculty_Courses(faculty,course_id) VALUES(?,?)",employee,course);
                return employee;
            });
        } catch(RuntimeException e) {
            try { Files.deleteIfExists(photo); } catch(IOException cleanup) { e.addSuppressed(cleanup); }
            throw e;
        }
    }
}
