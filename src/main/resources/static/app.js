'use strict';
const $ = id => document.getElementById(id);
const form = $('registration');
const selection = new Set();
let session, courses = [];
function notice(message, error = false) {
  $('status').textContent = message;
  $('status').classList.toggle('error', error);
}
function overlaps(a,b) {
  return a.year === b.year && a.term === b.term && a.meetings.some(x => b.meetings.some(y =>
    x.day === y.day && x.time.slice(0,5) < y.time.slice(6) && y.time.slice(0,5) < x.time.slice(6)));
}
function describe(c) {
  const slots = c.meetings.map(m => m.day + ' ' + m.time).join(', ') || 'Schedule pending';
  return [c.code + ' ' + c.name, c.term + ' ' + c.year, slots].join(' · ');
}
function renderSelection() {
  const picker = $('picker'), chosen = courses.filter(c => selection.has(c.id));
  picker.replaceChildren(new Option('Select a course to add', ''));
  $('selected').replaceChildren();
  for (const course of courses) {
    const clash = chosen.find(c => c.id !== course.id && overlaps(c,course));
    const selected = selection.has(course.id);
    const option = new Option(describe(course) + (selected ? ' (selected)' : clash ? ' (overlaps ' + clash.code + ')' : ''), course.id);
    option.disabled = selected || !!clash || !course.meetings.length;
    picker.add(option);
    if (selected) {
      const row = document.createElement('li'), remove = document.createElement('button');
      remove.type = 'button'; remove.textContent = 'Remove'; remove.ariaLabel = 'Remove ' + course.code;
      remove.onclick = () => { selection.delete(course.id); renderSelection(); picker.focus(); };
      row.append(describe(course),remove); $('selected').append(row);
    }
  }
  picker.setCustomValidity(chosen.length ? '' : 'Select at least one course.');
}
$('picker').onchange = e => { if(e.target.value) selection.add(Number(e.target.value)); renderSelection(); };
async function init() {
  try {
    const res = await fetch('/api/session');
    if (res.status === 401) {
      const signIn = await fetch('/api/sign-in');
      if (!signIn.ok) throw Error();
      const method = await signIn.json();
      if (method.mode === 'demo') {
        $('demoCsrf').name = method.name;
        $('demoCsrf').value = method.token;
        $('demo').hidden = false;
      } else {
        $('login').hidden = false;
      }
      if (location.search.includes('login=failed')) notice('Sign-in was unsuccessful. Try again.',true);
      return;
    }
    if (!res.ok) throw Error();
    session = await res.json();
    $('account').textContent = session.email + (session.admin ? ' · Admin' : ' · Normal User');
    $('logout').hidden = false;
    const response = await fetch('/api/catalog');
    if (!response.ok) throw Error();
    const data = await response.json(); courses = data.courses;
    if (session.admin) {
      data.departments.forEach(d => form.elements.department.add(new Option(d.name,d.id)));
      renderSelection(); form.hidden = false;
    } else {
      for (const c of courses) {
        const li = document.createElement('li'); li.textContent = describe(c); $('catalogue').append(li);
      }
      $('reader').hidden = false;
    }
  } catch { notice('Could not load the registration portal. Reload to try again.',true); }
}
$('logout').onclick = async () => {
  try {
    const res = await fetch('/logout',{method:'POST',headers:{[session.header]:session.csrf}});
    if(!res.ok) throw Error();
    location.replace('/');
  } catch { notice('Sign-out failed. Reload and try again.',true); }
};
form.onsubmit = async e => {
  e.preventDefault();
  const file = form.elements.photograph.files[0];
  if (!file || file.size > 2*1024*1024) { notice('Choose a photograph up to 2 MB.',true); return; }
  const data = new FormData(form);
  for (const id of selection) data.append('courseIds',id);
  $('submit').disabled = true;
  try {
    const response = await fetch('/api/faculty',{method:'POST',headers:{[session.header]:session.csrf},body:data});
    if ([401,403].includes(response.status)) throw Error('Registration access expired or was denied. Reload and sign in as Admin.');
    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw Error(result.message || 'Registration failed. Review the form and try again.');
    notice('Faculty registered. Employee ID ' + result.employeeId + '.');
    form.reset(); selection.clear(); renderSelection();
  } catch (err) { notice(err.message,true); }
  finally { $('submit').disabled = false; $('status').scrollIntoView({block:'center'}); }
};
init();
