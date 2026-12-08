INSERT INTO Departments VALUES (1,'Computer Science',60),(2,'Electronics',40) ON CONFLICT(department_id) DO NOTHING;
INSERT INTO Courses(course_id,course_code,name,year,term,credits,capacity) VALUES
(1,'CS301','Database Systems',2026,'Autumn',4,60),
(2,'CS302','Operating Systems',2026,'Autumn',4,60),
(3,'CS303','Computer Networks',2026,'Autumn',4,45),
(4,'EC301','Digital Systems',2026,'Autumn',3,45),
(5,'CS304','Distributed Systems',2027,'Spring',4,45)
ON CONFLICT(course_id) DO NOTHING;
INSERT INTO Course_Schedule VALUES
(1,1,'Mon','09:00-10:00','201','A'),(2,1,'Wed','11:00-12:00','201','A'),
(3,2,'Tue','09:00-10:00','204','A'),(4,2,'Wed','11:00-12:00','204','A'),
(5,3,'Mon','10:00-11:00','105','B'),(6,4,'Mon','09:30-10:30','110','B'),
(7,5,'Mon','09:00-10:00','203','A') ON CONFLICT(id) DO NOTHING;
