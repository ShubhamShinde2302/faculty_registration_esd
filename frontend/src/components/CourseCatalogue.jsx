import { useMemo, useState } from 'react';
import { formatSchedule } from '../utils/courses';

export default function CourseCatalogue({ courses }) {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return courses;
    return courses.filter(
      (c) =>
        c.code.toLowerCase().includes(q) ||
        c.name.toLowerCase().includes(q) ||
        `${c.term} ${c.year}`.toLowerCase().includes(q)
    );
  }, [courses, query]);

  return (
    <section className="card">
      <div className="section-head">
        <div>
          <h2>Course catalogue</h2>
          <p className="muted">
            Faculty registration is available to administrators. You have read-only access to the
            active course timetable.
          </p>
        </div>
        <span className="pill-count">{filtered.length} courses</span>
      </div>

      <div className="search-row">
        <input
          type="search"
          className="search-input"
          placeholder="Search by course code, title, or term…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Filter courses"
        />
      </div>

      {filtered.length === 0 ? (
        <p className="empty-state">No courses match &ldquo;{query}&rdquo;.</p>
      ) : (
        <ul className="course-grid">
          {filtered.map((course) => (
            <li key={course.id} className="course-card">
              <div className="course-card-top">
                <span className="course-code">{course.code}</span>
                <span className="term-badge">
                  {course.term} {course.year}
                </span>
              </div>
              <div className="course-name">{course.name}</div>
              <div className="meeting-list">
                {course.meetings && course.meetings.length > 0 ? (
                  course.meetings.map((m, idx) => (
                    <span key={idx} className="meeting-pill">
                      {m.day} · {m.time}
                    </span>
                  ))
                ) : (
                  <span className="meeting-pill pending">{formatSchedule(course)}</span>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

