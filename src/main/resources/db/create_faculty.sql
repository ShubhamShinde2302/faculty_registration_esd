CREATE TABLE IF NOT EXISTS Departments (
  department_id INTEGER PRIMARY KEY, name TEXT NOT NULL UNIQUE, capacity INTEGER CHECK(capacity >= 0)
);
CREATE TABLE IF NOT EXISTS Employees (
  employee_id INTEGER PRIMARY KEY AUTOINCREMENT,
  first_name TEXT NOT NULL, last_name TEXT NOT NULL,
  email TEXT COLLATE NOCASE NOT NULL UNIQUE,
  title TEXT NOT NULL, photograph_path TEXT NOT NULL UNIQUE,
  department INTEGER NOT NULL REFERENCES Departments(department_id)
);
CREATE TABLE IF NOT EXISTS Courses (
  course_id INTEGER PRIMARY KEY, course_code TEXT NOT NULL UNIQUE, name TEXT NOT NULL,
  description TEXT, year INTEGER NOT NULL, term TEXT NOT NULL,
  faculty INTEGER REFERENCES Employees(employee_id), credits INTEGER, capacity INTEGER
);
CREATE TABLE IF NOT EXISTS Course_Schedule (
  id INTEGER PRIMARY KEY, course_id INTEGER NOT NULL REFERENCES Courses(course_id),
  day TEXT NOT NULL CHECK(day IN ('Mon','Tue','Wed','Thu','Fri','Sat','Sun')),
  time TEXT NOT NULL CHECK(time GLOB '[0-2][0-9]:[0-5][0-9]-[0-2][0-9]:[0-5][0-9]'
    AND substr(time,1,2) < '24' AND substr(time,7,2) < '24'
    AND substr(time,1,5) < substr(time,7,5)),
  room TEXT, building TEXT, UNIQUE(course_id,day,time)
);
CREATE TABLE IF NOT EXISTS Faculty_Courses (
  id INTEGER PRIMARY KEY, faculty INTEGER NOT NULL REFERENCES Employees(employee_id),
  course_id INTEGER NOT NULL REFERENCES Courses(course_id), UNIQUE(faculty,course_id)
);
