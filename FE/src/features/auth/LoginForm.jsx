import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Alert from '../../components/ui/Alert.jsx';
import Button from '../../components/ui/Button.jsx';
import Field from '../../components/ui/Field.jsx';
import Icon from '../../components/ui/Icon.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import AuthHeading, { authLinkClass } from './AuthHeading.jsx';

export default function LoginForm() {
  const { login } = useAuth();
  const location = useLocation();
  // Set by SignupForm after a successful signup.
  const { email: prefilledEmail = '', notice = null } = location.state ?? {};

  const [values, setValues] = useState({ identifier: prefilledEmail, password: '' });
  const [errors, setErrors] = useState({});
  const [alert, setAlert] = useState(notice ? { type: 'success', message: notice } : null);
  const [loading, setLoading] = useState(false);
  const passwordRef = useRef(null);

  useEffect(() => {
    if (notice) passwordRef.current?.focus();
  }, [notice]);

  const onChange = (e) => {
    const { name, value } = e.target;
    setValues((v) => ({ ...v, [name]: value }));
    setErrors((errs) => ({ ...errs, [name]: undefined }));
  };

  async function onSubmit(e) {
    e.preventDefault();
    setAlert(null);
    setErrors({});
    setLoading(true);

    try {
      await login({ identifier: values.identifier.trim(), password: values.password });
      // Success: GuestRoute now redirects, this component unmounts.
    } catch (err) {
      setErrors(err.fields ?? {});
      setAlert({ type: 'error', message: err.message });
      setLoading(false);
    }
  }

  return (
    <section aria-labelledby="login-title">
      <AuthHeading id="login-title" kicker="ACCESS // SIGN IN" title="LOGIN" subtitle="Enter your credentials." />

      <form className="flex flex-col gap-5" onSubmit={onSubmit} noValidate>
        {alert && <Alert tone={alert.type}>{alert.message}</Alert>}

        <Field
          id="login-identifier"
          name="identifier"
          label="Email or username"
          placeholder="user@modus.io"
          autoComplete="username"
          value={values.identifier}
          onChange={onChange}
          error={errors.identifier}
          required
        />
        <div className="flex flex-col gap-2">
          <Field
            ref={passwordRef}
            id="login-password"
            name="password"
            label="Password"
            placeholder="••••••••"
            autoComplete="current-password"
            password
            value={values.password}
            onChange={onChange}
            error={errors.password}
            required
          />
          <Link to="/forgot" className={`${authLinkClass} self-end`}>
            Forgot password
          </Link>
        </div>

        <Button type="submit" size="lg" loading={loading} className="w-full">
          Access
        </Button>
      </form>

      <p className="mt-6 flex items-center justify-center gap-2 border-t border-outline-variant pt-5 text-sm text-on-surface-variant">
        New here?
        <Link to="/signup" className={authLinkClass}>
          Join <Icon name="arrow_forward" className="text-base" />
        </Link>
      </p>
    </section>
  );
}
