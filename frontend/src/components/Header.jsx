export default function Header({ session, onSignOut, signingOut }) {
  return (
    <header className="topbar">
      <div className="topbar-inner">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">
            AE
          </span>
          <div>
            <strong className="brand-title">Academic ERP</strong>
            <span className="brand-subtitle">Faculty Portal · 3.1</span>
          </div>
        </div>

        {session && (
          <div className="account-bar">
            <div className="account-meta">
              <span className="account-email">{session.email}</span>
              <span className={`role-badge ${session.admin ? 'role-admin' : 'role-user'}`}>
                {session.admin ? 'Admin' : 'Normal User'}
              </span>
            </div>
            <button
              className="btn btn-ghost"
              type="button"
              onClick={onSignOut}
              disabled={signingOut}
            >
              {signingOut ? 'Signing out…' : 'Sign out'}
            </button>
          </div>
        )}
      </div>
    </header>
  );
}

