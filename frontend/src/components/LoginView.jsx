export default function LoginView({ signInMethod }) {
  if (!signInMethod) return null;

  return (
    <section className="card login-card">
      <div className="login-badge">Authentication Required</div>
      <h2>Sign in to continue</h2>
      {signInMethod.mode === 'demo' ? (
        <>
          <p className="muted">
            Choose <strong>Admin</strong> to register faculty or{' '}
            <strong>Normal User</strong> to browse the course catalogue.
          </p>
          <form className="login-actions" action="/login" method="post">
            <input type="hidden" name={signInMethod.name} value={signInMethod.token} />
            <input type="hidden" name="password" value="local-demo" />
            <button className="btn btn-primary" name="username" value="admin@example.test">
              Continue as Admin
            </button>
            <button className="btn btn-secondary" name="username" value="reader@example.test">
              Continue as Normal User
            </button>
          </form>
        </>
      ) : (
        <>
          <p className="muted">
            Use your university Google account to access the course catalogue or register new
            faculty members.
          </p>
          <div className="login-actions">
            <a className="btn btn-primary google-btn" href="/oauth2/authorization/google">
              <svg className="google-icon" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="currentColor"
                  d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27 3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10 5.35 0 9.25-3.67 9.25-9.09 0-1.15-.15-1.81-.15-1.81Z"
                />
              </svg>
              Continue with Google
            </a>
          </div>
        </>
      )}
    </section>
  );
}

