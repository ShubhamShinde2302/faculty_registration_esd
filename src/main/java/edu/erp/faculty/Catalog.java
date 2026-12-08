package edu.erp.faculty;

import java.util.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
class Catalog {
    private final JdbcTemplate db;
    Catalog(JdbcTemplate db) { this.db=db; }
    List<Map<String,Object>> departments() {
        return db.queryForList("SELECT department_id AS id,name FROM Departments ORDER BY name");
    }
    Map<Integer,Course> courses() {
        Map<Integer,Course> catalog=new LinkedHashMap<>();
        db.query("""
            SELECT c.course_id,c.course_code,c.name,c.year,c.term,s.day,s.time
            FROM Courses c LEFT JOIN Course_Schedule s ON c.course_id=s.course_id
            ORDER BY c.course_code,s.id
            """, rs -> {
            int id=rs.getInt(1);
            Course course=catalog.get(id);
            if(course==null) {
                course=new Course(id,rs.getString(2),rs.getString(3),rs.getInt(4),rs.getString(5),new ArrayList<>());
                catalog.put(id,course);
            }
            if(rs.getString(6)!=null) course.meetings().add(new Meeting(rs.getString(6),rs.getString(7)));
        });
        return catalog;
    }
}
