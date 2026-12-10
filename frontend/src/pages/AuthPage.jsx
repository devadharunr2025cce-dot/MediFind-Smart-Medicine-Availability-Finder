import { useEffect, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';
import api, { getErrorMessage } from '../services/api.js';

const blankForm = {
  name: '',
  email: '',
  password: '',
  pharmacyName: '',
  phone: '',
  address: ''
};

export default function AuthPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, signIn } = useAuth();
  const isRegistration = location.pathname === '/register';
  const [role, setRole] = useState(new URLSearchParams(location.search).get('role') || 'pharmacy');
  const [form, setForm] = useState(blankForm);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const requestedRole = new URLSearchParams(location.search).get('role');
    if (requestedRole === 'customer' || requestedRole === 'pharmacy') {
      setRole(requestedRole);
    }
  }, [location.search]);

  if (user) {
    return <Navigate to={`/${user.role}/dashboard`} replace />;
  }

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function submit(event) {
    event.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const endpoint = isRegistration ? '/auth/register' : '/auth/login';
      const { data } = await api.post(endpoint, { ...form, role });
      signIn(data);
      navigate(`/${data.user.role}/dashboard`, { replace: true });
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Could not sign you in. Please try again.'));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-page">
      <header className="site-header">
        <div className="container header-content">
          <Link className="brand" to="/signin">Medi<span>Find</span></Link>
          <span className="header-label">Medicine, made easier</span>
        </div>
      </header>
      <main className="auth-main">
        <section className="auth-card">
          <p className="eyebrow">{isRegistration ? 'Create your account' : 'Welcome back'}</p>
          <h1>{isRegistration ? 'Join MediFind' : 'Sign in to MediFind'}</h1>
          <p className="auth-lede">
            {isRegistration
              ? 'Choose how you will use MediFind to get started.'
              : 'Choose your account type to continue to the right dashboard.'}
          </p>

          <div className="role-options" aria-label="Choose account type">
            <button
              type="button"
              className={`role-option ${role === 'pharmacy' ? 'selected' : ''}`}
              aria-pressed={role === 'pharmacy'}
              onClick={() => setRole('pharmacy')}
            >
              <span className="role-icon" aria-hidden="true">P</span>
              <span>
                <strong>{isRegistration ? 'Pharmacy Owner' : 'Sign in as Pharmacy'}</strong>
                <small>Manage your medicine listings</small>
              </span>
            </button>
            <button
              type="button"
              className={`role-option ${role === 'customer' ? 'selected' : ''}`}
              aria-pressed={role === 'customer'}
              onClick={() => setRole('customer')}
            >
              <span className="role-icon customer-icon" aria-hidden="true">C</span>
              <span>
                <strong>{isRegistration ? 'Customer' : 'Sign in as Customer'}</strong>
                <small>Find and compare local prices</small>
              </span>
            </button>
          </div>

          <form className="auth-form" onSubmit={submit}>
            {isRegistration && (
              <label>
                {role === 'pharmacy' ? 'Your name' : 'Full name'}
                <input name="name" value={form.name} onChange={updateField} autoComplete="name" required maxLength="100" />
              </label>
            )}
            <label>
              Email address
              <input name="email" type="email" value={form.email} onChange={updateField} autoComplete="email" required maxLength="254" />
            </label>
            <label>
              Password
              <input
                name="password"
                type="password"
                value={form.password}
                onChange={updateField}
                autoComplete={isRegistration ? 'new-password' : 'current-password'}
                minLength="8"
                required
              />
            </label>
            {isRegistration && role === 'pharmacy' && (
              <>
                <label>
                  Pharmacy name
                  <input name="pharmacyName" value={form.pharmacyName} onChange={updateField} required maxLength="120" />
                </label>
                <label>
                  Contact phone
                  <input name="phone" type="tel" value={form.phone} onChange={updateField} autoComplete="tel" required maxLength="40" />
                </label>
                <label>
                  Pharmacy address
                  <input name="address" value={form.address} onChange={updateField} autoComplete="street-address" required maxLength="250" />
                </label>
              </>
            )}
            {error && <div className="notice notice-error" role="alert">{error}</div>}
            <button className="button button-primary auth-submit" disabled={submitting}>
              {submitting
                ? 'Please wait…'
                : isRegistration
                  ? `Register as ${role === 'pharmacy' ? 'Pharmacy' : 'Customer'}`
                  : role === 'pharmacy'
                    ? 'Sign in as Pharmacy'
                    : 'Sign in as Customer'}
            </button>
          </form>
          <p className="auth-switch">
            {isRegistration ? 'Already have an account?' : 'New to MediFind?'}{' '}
            <Link to={isRegistration ? `/signin?role=${role}` : `/register?role=${role}`}>
              {isRegistration ? 'Sign in' : 'Create an account'}
            </Link>
          </p>
        </section>
      </main>
      <footer className="site-footer">
        <div className="container footer-content">
          <span className="brand">Medi<span>Find</span></span>
          <p>Medicine information from local pharmacies.</p>
        </div>
      </footer>
    </div>
  );
}
