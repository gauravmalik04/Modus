import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Alert from '../../components/ui/Alert.jsx';
import Button from '../../components/ui/Button.jsx';
import Field from '../../components/ui/Field.jsx';
import Icon from '../../components/ui/Icon.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { passwordStrength } from '../../lib/validation.js';
import AuthHeading, { authLinkClass } from './AuthHeading.jsx';
import StrengthMeter from './StrengthMeter.jsx';

const EMPTY = { username: '', email: '', password: '', confirmPassword: '' };

export default function SignupForm() {
  const { signup } = useAuth();
  const navigate = useNavigate();

  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [alert, setAlert] = useState(null);
  const [loading, setLoading] = useState(false);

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

    const email = values.email.trim();
    try {
      await signup({ ...values, username: values.username.trim(), email });
      navigate('/login', {
        state: { email, notice: 'Account created! Enter your password to log in.' },
      });
    } catch (err) {
      setErrors(err.fields ?? {});
      setAlert({ type: 'error', message: err.message });
      setLoading(false);
    }
  }

  return (
    <section aria-labelledby="signup-title">
      <AuthHeading id="signup-title" kicker="ACCESS // NEW ACCOUNT" title="SIGNUP" subtitle="Create your Modus account." />

      <form className="flex flex-col gap-5" onSubmit={onSubmit} noValidate>
        {alert && <Alert tone={alert.type}>{alert.message}</Alert>}

        <Field
          id="signup-username"
          name="username"
          label="Username"
          placeholder="jane_doe"
          autoComplete="username"
          value={values.username}
          onChange={onChange}
          error={errors.username}
          required
        />
        <Field
          id="signup-email"
          name="email"
          type="email"
          label="Email address"
          placeholder="hello@modus.io"
          autoComplete="email"
          value={values.email}
          onChange={onChange}
          error={errors.email}
          required
        />
        <div className="flex flex-col gap-2.5">
          <Field
            id="signup-password"
            name="password"
            label="Password"
            placeholder="••••••••"
            autoComplete="new-password"
            password
            value={values.password}
            onChange={onChange}
            error={errors.password}
            required
          />
          <StrengthMeter score={passwordStrength(values.password)} />
        </div>
        <Field
          id="signup-confirm-password"
          name="confirmPassword"
          label="Confirm password"
          placeholder="••••••••"
          autoComplete="new-password"
          password
          value={values.confirmPassword}
          onChange={onChange}
          error={errors.confirmPassword}
          required
        />

        <Button type="submit" size="lg" loading={loading} className="w-full">
          Create account
        </Button>
      </form>

      <p className="mt-6 flex items-center justify-center gap-2 border-t border-outline-variant pt-5 text-sm text-on-surface-variant">
        Already a member?
        <Link to="/login" className={authLinkClass}>
          Login <Icon name="arrow_forward" className="text-base" />
        </Link>
      </p>
    </section>
  );
}
