import { useEffect, useMemo, useRef, useState } from 'react';
import { formatSchedule, overlaps } from '../utils/courses';

const INITIAL_FORM = {
  firstName: '',
  lastName: '',
  email: '',
  title: '',
  department: '',
};

export default function RegistrationForm({ departments, courses, session, onNotice }) {
  const [fields, setFields] = useState(INITIAL_FORM);
  const [selectedIds, setSelectedIds] = useState([]);
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fileInputRef = useRef(null);
  const pickerRef = useRef(null);
  const submittingRef = useRef(false);

  const selectedCourses = useMemo(
    () => courses.filter((c) => selectedIds.includes(c.id)),
    [courses, selectedIds]
  );

  useEffect(() => {
    if (!photoFile) {
      setPhotoPreview('');
      return;
    }
    const url = URL.createObjectURL(photoFile);
    setPhotoPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [photoFile]);

  useEffect(() => {
    if (pickerRef.current) {
      pickerRef.current.setCustomValidity(
        selectedCourses.length > 0 ? '' : 'Select at least one course.'
      );
    }
  }, [selectedCourses.length]);

  const handleFieldChange = (e) => {
    const { name, value } = e.target;
    setFields((prev) => ({ ...prev, [name]: value }));
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0] || null;
    if (file && (file.size === 0 || file.size > 2 * 1024 * 1024)) {
      onNotice('Choose a photograph up to 2 MB.', true);
      e.target.value = '';
      setPhotoFile(null);
      return;
    }
    setPhotoFile(file);
  };

  const toggleCourse = (course) => {
    setSelectedIds((prev) => {
      if (prev.includes(course.id)) {
        return prev.filter((id) => id !== course.id);
      }
      if (!course.meetings?.length || courses.some(c => prev.includes(c.id) && overlaps(c, course))) return prev;
      return [...prev, course.id];
    });
  };

  const handlePickerChange = (e) => {
    const id = Number(e.target.value);
    const course = courses.find(c => c.id === id);
    if (!course || !course.meetings?.length) return;
    setSelectedIds(prev => prev.includes(id) || courses.some(c => prev.includes(c.id) && overlaps(c, course)) ? prev : [...prev, id]);
  };

  const removeCourse = (id) => {
    setSelectedIds((prev) => prev.filter((item) => item !== id));
    pickerRef.current?.focus();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submittingRef.current) return;
    if (!photoFile || photoFile.size > 2 * 1024 * 1024) {
      onNotice('Choose a photograph up to 2 MB.', true);
      return;
    }
    if (selectedIds.length === 0) {
      onNotice('Select at least one course.', true);
      return;
    }

    const data = new FormData();
    data.append('firstName', fields.firstName);
    data.append('lastName', fields.lastName);
    data.append('email', fields.email);
    data.append('title', fields.title);
    data.append('department', fields.department);
    data.append('photograph', photoFile);
    for (const id of selectedIds) {
      data.append('courseIds', String(id));
    }

    submittingRef.current = true;
    setSubmitting(true);
    try {
      const response = await fetch('/api/faculty', {
        method: 'POST',
        headers: { [session.header]: session.csrf },
        body: data,
      });
      if (response.status === 401 || response.status === 403) {
        throw new Error(
          'Registration access expired or was denied. Reload and sign in as Admin.'
        );
      }
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(
          result.message || 'Registration failed. Review the form and try again.'
        );
      }
      if (response.status !== 201 || !Number.isSafeInteger(result.employeeId) || result.employeeId <= 0) {
        throw new Error("Unexpected registration response. Verify whether the record was saved before retrying.");
      }
      onNotice(`Faculty registered. Employee ID ${result.employeeId}.`, false);
      setFields(INITIAL_FORM);
      setSelectedIds([]);
      setPhotoPreview('');
      setPhotoFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch (err) {
      onNotice(err.message, true);
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  return (
    <form className="registration-form" onSubmit={handleSubmit}>
      <section className="card" inert={submitting}>
        <div className="section-head">
          <div>
            <h2>Faculty details</h2>
            <p className="muted">
              Enter personnel information and upload a verified JPEG or PNG portrait.
            </p>
          </div>
          <span className="step-tag">Step 1 of 2</span>
        </div>

        <div className="form-grid">
          <label className="field">
            <span>First name</span>
            <input
              required
              name="firstName"
              maxLength={80}
              autoComplete="given-name"
              placeholder="e.g. Asha"
              value={fields.firstName}
              onChange={handleFieldChange}
            />
          </label>

          <label className="field">
            <span>Last name</span>
            <input
              required
              name="lastName"
              maxLength={80}
              autoComplete="family-name"
              placeholder="e.g. Rao"
              value={fields.lastName}
              onChange={handleFieldChange}
            />
          </label>

          <label className="field">
            <span>Email address</span>
            <input
              required
              type="email"
              name="email"
              maxLength={254}
              autoComplete="email"
              placeholder="asha.rao@university.edu"
              value={fields.email}
              onChange={handleFieldChange}
            />
          </label>

          <label className="field">
            <span>Academic title</span>
            <input
              required
              name="title"
              maxLength={80}
              placeholder="e.g. Assistant Professor"
              value={fields.title}
              onChange={handleFieldChange}
            />
          </label>

          <label className="field">
            <span>Department</span>
            <select
              required
              name="department"
              value={fields.department}
              onChange={handleFieldChange}
            >
              <option value="">Select department</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </label>

          <div className="field">
            <label htmlFor="photograph-input" className="field-label">
              <span>Photograph</span>
              <small className="hint">JPEG or PNG · up to 2 MB · max 8 megapixels</small>
            </label>
            <div className={`upload-box ${photoPreview ? 'has-preview' : ''}`}>
              <input
                id="photograph-input"
                ref={fileInputRef}
                required
                name="photograph"
                type="file"
                accept="image/jpeg,image/png"
                onChange={handlePhotoChange}
              />
              {photoFile && photoPreview && (
                <div className="photo-preview">
                  <img src={photoPreview} alt="Selected faculty portrait preview" />
                  <div className="photo-meta">
                    <span className="photo-name">{photoFile.name}</span>
                    <span className="photo-size">
                      {(photoFile.size / 1024).toFixed(1)} KB
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="card" inert={submitting}>
        <div className="section-head">
          <div>
            <h2>Teaching assignments</h2>
            <p className="muted">
              Courses with overlapping meetings in the same term are automatically locked.
            </p>
          </div>
          <span className="step-tag">Step 2 of 2</span>
        </div>

        <label className="field picker-field">
          <span>Quick add from dropdown</span>
          <select id="picker" ref={pickerRef} value="" onChange={handlePickerChange}>
            <option value="">Select a course to add</option>
            {courses.map((course) => {
              const isSelected = selectedIds.includes(course.id);
              const clash = selectedCourses.find(
                (c) => c.id !== course.id && overlaps(c, course)
              );
              const noMeetings = !course.meetings || course.meetings.length === 0;
              const suffix = isSelected
                ? ' (selected)'
                : clash
                  ? ` (overlaps ${clash.code})`
                  : noMeetings
                    ? ' (schedule pending)'
                    : '';
              return (
                <option
                  key={course.id}
                  value={course.id}
                  disabled={isSelected || !!clash || noMeetings}
                >
                  {course.code} {course.name} · {course.term} {course.year} ·{' '}
                  {formatSchedule(course)}
                  {suffix}
                </option>
              );
            })}
          </select>
        </label>

        <div className="course-grid selectable-grid">
          {courses.map((course) => {
            const isSelected = selectedIds.includes(course.id);
            const clash = selectedCourses.find(
              (c) => c.id !== course.id && overlaps(c, course)
            );
            const noMeetings = !course.meetings || course.meetings.length === 0;
            const disabled = (!isSelected && !!clash) || noMeetings;

            return (
              <button
                key={course.id}
                type="button"
                className={`course-card interactive ${isSelected ? 'selected' : ''} ${
                  clash && !isSelected ? 'clashing' : ''
                }`}
                disabled={disabled}
                onClick={() => toggleCourse(course)}
                aria-pressed={isSelected}
              >
                <div className="course-card-top">
                  <span className="course-code">{course.code}</span>
                  <span className="term-badge">
                    {course.term} {course.year}
                  </span>
                </div>
                <div className="course-name">{course.name}</div>
                <div className="meeting-list">
                  {!noMeetings ? (
                    course.meetings.map((m, idx) => (
                      <span key={idx} className="meeting-pill">
                        {m.day} · {m.time}
                      </span>
                    ))
                  ) : (
                    <span className="meeting-pill pending">Schedule pending</span>
                  )}
                </div>
                <div className="course-state">
                  {isSelected ? (
                    <span className="state-chip state-selected">Selected · Click to remove</span>
                  ) : clash ? (
                    <span className="state-chip state-clash">Overlaps {clash.code}</span>
                  ) : noMeetings ? (
                    <span className="state-chip state-pending">Unavailable</span>
                  ) : (
                    <span className="state-chip state-available">Available</span>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        <div className="selected-summary">
          <div className="selected-header">
            <strong>Assigned courses ({selectedCourses.length})</strong>
            {selectedCourses.length === 0 && (
              <span className="hint">Select at least one course to continue.</span>
            )}
          </div>
          {selectedCourses.length > 0 && (
            <ul className="selected-list">
              {selectedCourses.map((course) => (
                <li key={course.id} className="selected-item">
                  <span>
                    <strong>{course.code}</strong> {course.name} · {course.term} {course.year} ·{' '}
                    {formatSchedule(course)}
                  </span>
                  <button
                    type="button"
                    className="btn btn-remove"
                    aria-label={`Remove ${course.code}`}
                    onClick={() => removeCourse(course.id)}
                  >
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <div className="submit-bar">
        <button className="btn btn-primary btn-submit" type="submit" disabled={submitting}>
          {submitting ? 'Registering faculty…' : 'Register faculty'}
        </button>
      </div>
    </form>
  );
}

