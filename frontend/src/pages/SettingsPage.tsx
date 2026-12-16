import { User, Shield, Info } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { formatDate, getInitials } from '../utils/format';
import './SettingsPage.css';

export function SettingsPage() {
  const { user } = useAuth();

  return (
    <div className="settings-page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Settings</h1>
          <p className="page-subtitle">View your account information and workspace details.</p>
        </div>
      </div>

      <div className="settings-grid">
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Account</h2>
              <p className="card-subtitle">Information for the currently signed-in user.</p>
            </div>
          </div>
          <div className="card-body">
            <div className="settings-profile">
              <div className="settings-avatar" aria-hidden="true">{getInitials(user?.name || 'User')}</div>
              <div>
                <p className="settings-profile-name">{user?.name || '—'}</p>
                <p className="settings-profile-email">{user?.email || '—'}</p>
              </div>
            </div>

            <div className="settings-info-list">
              <div className="settings-info-row">
                <span className="settings-info-label"><User size={15} /> Name</span>
                <span className="settings-info-value">{user?.name || '—'}</span>
              </div>
              <div className="settings-info-row">
                <span className="settings-info-label"><MailIcon /> Email</span>
                <span className="settings-info-value">{user?.email || '—'}</span>
              </div>
              <div className="settings-info-row">
                <span className="settings-info-label"><Info size={15} /> Member since</span>
                <span className="settings-info-value">{formatDate(user?.created_at)}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Access & permissions</h2>
              <p className="card-subtitle">How access is handled in this workspace.</p>
            </div>
          </div>
          <div className="card-body">
            <div className="settings-note">
              <div className="settings-note-icon"><Shield size={18} /></div>
              <div>
                <p className="settings-note-title">Role-based access control</p>
                <p className="settings-note-text">
                  Your permissions are managed by the system administrator. If an action is restricted, the application will show a permission message when the server denies access.
                </p>
              </div>
            </div>

            <div className="settings-info-list" style={{ marginTop: 20 }}>
              <div className="settings-info-row">
                <span className="settings-info-label">Session</span>
                <span className="settings-info-value"><span className="status-pill status-pill-success">Active</span></span>
              </div>
              <div className="settings-info-row">
                <span className="settings-info-label">Authentication</span>
                <span className="settings-info-value">Bearer token (Sanctum)</span>
              </div>
            </div>

            <p className="settings-footnote">
              Role and permission management is not available in the current API. This area is ready to be expanded when those endpoints are added.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function MailIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect width="20" height="16" x="2" y="4" rx="2" />
      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
    </svg>
  );
}
