import { useState } from 'react';
import type { FormEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage, getFieldErrors } from '../api/client';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { ThemeToggle } from '../components/ThemeToggle';
import './LoginPage.css';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname || '/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const next: Record<string, string> = {};
    if (!email.trim()) next.email = 'Email is required.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) next.email = 'Enter a valid email address.';
    if (!password) next.password = 'Password is required.';
    setFieldErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!validate()) return;
    setLoading(true);
    try {
      await login(email.trim(), password);
      navigate(from, { replace: true });
    } catch (err) {
      const fe = getFieldErrors(err);
      if (Object.keys(fe).length > 0) setFieldErrors(fe);
      setFormError(getErrorMessage(err, 'Unable to sign in. Please try again.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-shell">
        <div className="login-panel">
          <div className="login-theme-toggle">
            <ThemeToggle />
          </div>
          <div className="login-brand">
            <div className="login-brand-mark" aria-hidden="true">
              <span className="login-brand-dot" />
            </div>
            <span className="login-brand-name">Nexus</span>
          </div>

          <div className="login-header">
            <p className="login-eyebrow">Employee management</p>
            <h1 className="login-title">Welcome back</h1>
            <p className="login-subtitle">Sign in to manage your team and workspace.</p>
          </div>

          {formError && (
            <div className="alert alert-error login-alert" role="alert">
              {formError}
            </div>
          )}

          <form className="login-form" onSubmit={handleSubmit} noValidate>
            <Input
              label="Email address"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@company.com"
              value={email}
              onChange={(e) => { setEmail(e.target.value); setFieldErrors((p) => ({ ...p, email: '' })); }}
              error={fieldErrors.email}
              iconLeft={<Mail size={16} />}
              disabled={loading}
              required
            />

            <Input
              label="Password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => { setPassword(e.target.value); setFieldErrors((p) => ({ ...p, password: '' })); }}
              error={fieldErrors.password}
              iconLeft={<Lock size={16} />}
              iconRight={showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              onIconRightClick={() => setShowPassword((v) => !v)}
              iconRightLabel={showPassword ? 'Hide password' : 'Show password'}
              disabled={loading}
              required
            />

            <Button type="submit" loading={loading} className="login-submit">
              {loading ? 'Signing in' : 'Sign in'}
            </Button>
          </form>

          <p className="login-footnote">
            Access is managed by your administrator.
          </p>
        </div>

        <div className="login-aside" aria-hidden="true">
          <div className="login-aside-inner">
            <p className="login-aside-label">Nexus workspace</p>
            <h2 className="login-aside-title">People operations, organized.</h2>
            <p className="login-aside-text">
              A clear, secure place to manage employee records, keep information up to date, and stay in control of your team data.
            </p>
            <div className="login-aside-list">
              <div className="login-aside-item">
                <span className="login-aside-item-dot" />
                <span>Centralized employee records</span>
              </div>
              <div className="login-aside-item">
                <span className="login-aside-item-dot" />
                <span>Secure role-based access</span>
              </div>
              <div className="login-aside-item">
                <span className="login-aside-item-dot" />
                <span>Clean, focused workflows</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
