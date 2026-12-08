-- SQLite declares foreign keys in CREATE TABLE. Add lookup indexes here.
CREATE INDEX IF NOT EXISTS ix_employee_department ON Employees(department);
CREATE INDEX IF NOT EXISTS ix_faculty_course_reverse ON Faculty_Courses(course_id,faculty);
