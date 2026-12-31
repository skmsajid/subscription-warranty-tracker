import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { loginUser } from '../api/api.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function LoginPage() {
  const [values, setValues] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  function updateField(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: '' }));
    setMessage('');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
      nextErrors.email = 'Enter a valid email address.';
    }
    if (!values.password) nextErrors.password = 'Password is required.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setSubmitting(true);
    setMessage('');
    try {
      const { token, user } = await loginUser({
        email: values.email.trim(),
        password: values.password,
      });
      login(token, user);
      navigate(location.state?.from?.pathname || '/', { replace: true });
    } catch (error) {
      const backendErrors = Object.fromEntries(
        (error.errors || []).map(({ field, message: errorMessage }) => [field, errorMessage]),
      );
      setErrors(backendErrors);
      setMessage(error.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card" aria-labelledby="login-title">
        <div className="brand-mark" aria-hidden="true">R</div>
        <p className="eyebrow">WELCOME BACK</p>
        <h1 id="login-title">Sign in to your tracker</h1>
        <p className="auth-intro">Keep every renewal and warranty date in view.</p>
        {message && <div className="form-banner form-banner-error" role="alert">{message}</div>}
        <form className="form-stack" onSubmit={handleSubmit} noValidate>
          <label className="field">
            <span>Email address</span>
            <input
              autoComplete="email"
              name="email"
              type="email"
              value={values.email}
              onChange={updateField}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? 'login-email-error' : undefined}
            />
            {errors.email && <small id="login-email-error" className="field-error">{errors.email}</small>}
          </label>
          <label className="field">
            <span>Password</span>
            <input
              autoComplete="current-password"
              name="password"
              type="password"
              value={values.password}
              onChange={updateField}
              aria-invalid={Boolean(errors.password)}
              aria-describedby={errors.password ? 'login-password-error' : undefined}
            />
            {errors.password && <small id="login-password-error" className="field-error">{errors.password}</small>}
          </label>
          <button className="button button-primary button-full" type="submit" disabled={submitting}>
            {submitting ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
        <p className="demo-note">
          Demo login: <strong>demo@tracker.app</strong> / <strong>Demo@1234</strong>
        </p>
        <p className="auth-switch">New here? <Link to="/register">Create an account</Link></p>
      </section>
    </main>
  );
}
