import { useCallback, useEffect, useRef, useState } from 'react';
import Header from './components/Header';
import LoginView from './components/LoginView';
import RegistrationForm from './components/RegistrationForm';
import CourseCatalogue from './components/CourseCatalogue';

export default function App() {
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState(null);
  const [signInMethod, setSignInMethod] = useState(null);
  const [catalog, setCatalog] = useState({ departments: [], courses: [] });
  const [notice, setNotice] = useState({ message: '', error: false });
  const [signingOut, setSigningOut] = useState(false);

  const statusRef = useRef(null);

  const showNotice = useCallback((message, error = false) => {
    setNotice({ message, error });
    requestAnimationFrame(() => {
      statusRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  }, []);

  useEffect(() => {
    let active = true;
    async function loadPortal() {
      try {
        const res = await fetch('/api/session', { cache: 'no-store' });
        if (res.status === 401) {
          const signInRes = await fetch('/api/sign-in', { cache: 'no-store' });
          if (!signInRes.ok) throw new Error('Failed to load sign-in options.');
          const method = await signInRes.json();
          if (!active) return;
          setSignInMethod(method);
          if (window.location.search.includes('login=failed')) {
            setNotice({ message: 'Sign-in was unsuccessful. Try again.', error: true });
          }
          return;
        }
        if (!res.ok) throw new Error('Failed to verify session.');
        const sessionData = await res.json();
        const catalogRes = await fetch('/api/catalog', { cache: 'no-store' });
        if (!catalogRes.ok) throw new Error('Failed to load catalog.');
        const catalogData = await catalogRes.json();
        if (!active) return;
        setSession(sessionData);
        setCatalog({
          departments: catalogData.departments || [],
          courses: catalogData.courses || [],
        });
      } catch {
        if (active) {
          setNotice({
            message: 'Could not load the registration portal. Reload to try again.',
            error: true,
          });
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    loadPortal();
    return () => {
      active = false;
    };
  }, []);

  const handleSignOut = async () => {
    if (!session) return;
    setSigningOut(true);
    try {
      const res = await fetch('/logout', {
        method: 'POST',
        headers: { [session.header]: session.csrf },
      });
      if (!res.ok) throw new Error();
      window.location.replace('/');
    } catch {
      setSigningOut(false);
      showNotice('Sign-out failed. Reload and try again.', true);
    }
  };

  return (
    <div className="app-shell">
      <Header session={session} onSignOut={handleSignOut} signingOut={signingOut} />

      <main className="main-container">
        <div className="page-header">
          <h1>Faculty registration</h1>
          <p className="page-lead">
            Manage faculty onboarding, verified portrait uploads, and clash-free course
            assignments.
          </p>
        </div>

        <p
          ref={statusRef}
          role="status"
          aria-live="polite"
          className={`status-banner ${notice.error ? 'error' : ''} ${
            notice.message ? 'visible' : ''
          }`}
        >
          {notice.message}
        </p>

        {loading ? (
          <section className="card loading-card">
            <div className="spinner" aria-hidden="true" />
            <span>Loading Academic ERP…</span>
          </section>
        ) : !session ? (
          <LoginView signInMethod={signInMethod} />
        ) : session.admin ? (
          <RegistrationForm
            departments={catalog.departments}
            courses={catalog.courses}
            session={session}
            onNotice={showNotice}
          />
        ) : (
          <CourseCatalogue courses={catalog.courses} />
        )}
      </main>
    </div>
  );
}

