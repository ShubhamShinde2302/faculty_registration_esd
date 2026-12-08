export function overlaps(a, b) {
  return (
    a.year === b.year &&
    a.term === b.term &&
    a.meetings.some((x) =>
      b.meetings.some(
        (y) =>
          x.day === y.day &&
          x.time.slice(0, 5) < y.time.slice(6) &&
          y.time.slice(0, 5) < x.time.slice(6)
      )
    )
  );
}

export function formatSchedule(course) {
  if (!course.meetings || course.meetings.length === 0) {
    return 'Schedule pending';
  }
  return course.meetings.map((m) => `${m.day} ${m.time}`).join(', ');
}

