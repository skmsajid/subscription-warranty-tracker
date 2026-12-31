import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { registerUser } from '../api/api.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function RegisterPage() {
  const [values, setValues] = useState({ name: '', email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  function updateField(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: '' }));
    setMessage('');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = {};
    if (values.name.trim().length < 2 || values.name.trim().length > 60) {
      nextErrors.name = 'Name must be between 2 and 60 characters.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
      nextErrors.email = 'Enter a valid email address.';
    }
    if (values.password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.';
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setSubmitting(true);
    setMessage('');
    try {
      const { token, user } = await registerUser({
        name: values.name.trim(),
        email: values.email.trim(),
        password: values.password,
      });
      login(token, user);
      navigate('/', { replace: true });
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
      <section className="auth-card" aria-labelledby="register-title">
        <div className="brand-mark" aria-hidden="true">R</div>
        <p className="eyebrow">GET ORGANIZED</p>
        <h1 id="register-title">Create your account</h1>
        <p className="auth-intro">One calm place for subscriptions and warranties.</p>
        {message && <div className="form-banner form-banner-error" role="alert">{message}</div>}
        <form className="form-stack" onSubmit={handleSubmit} noValidate>
          <label className="field">
            <span>Your name</span>
            <input
              autoComplete="name"
              name="name"
              value={values.name}
              onChange={updateField}
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? 'register-name-error' : undefined}
            />
            {errors.name && <small id="register-name-error" className="field-error">{errors.name}</small>}
          </label>
          <label className="field">
            <span>Email address</span>
            <input
              autoComplete="email"
              name="email"
              type="email"
              value={values.email}
              onChange={updateField}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? 'register-email-error' : undefined}
            />
            {errors.email && <small id="register-email-error" className="field-error">{errors.email}</small>}
          </label>
          <label className="field">
            <span>Password</span>
            <input
              autoComplete="new-password"
              name="password"
              type="password"
              value={values.password}
              onChange={updateField}
              aria-invalid={Boolean(errors.password)}
              aria-describedby={errors.password ? 'register-password-error' : undefined}
            />
            {errors.password && <small id="register-password-error" className="field-error">{errors.password}</small>}
          </label>
          <button className="button button-primary button-full" type="submit" disabled={submitting}>
            {submitting ? 'Creating account…' : 'Create account'}
          </button>
        </form>
        <p className="auth-switch">Already have an account? <Link to="/login">Sign in</Link></p>
      </section>
    </main>
  );
}
