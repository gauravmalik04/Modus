import { useState } from 'react';
import { Link } from 'react-router-dom';
import Alert from '../../components/ui/Alert.jsx';
import Button from '../../components/ui/Button.jsx';
import Field from '../../components/ui/Field.jsx';
import Icon from '../../components/ui/Icon.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import AuthHeading, { authLinkClass } from './AuthHeading.jsx';

export default function ForgotForm() {
  const { recoverPassword } = useAuth();

  const [email, setEmail] = useState('');
  const [errors, setErrors] = useState({});
  const [alert, setAlert] = useState(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setAlert(null);
    setErrors({});
    setLoading(true);

    try {
      const { message } = await recoverPassword({ email: email.trim() });
      setAlert({ type: 'success', message });
      setEmail('');
    } catch (err) {
      setErrors(err.fields ?? {});
      setAlert({ type: 'error', message: err.message });
    } finally {
      setLoading(false);
    }
  }

  return (
    <section aria-labelledby="forgot-title">
      <AuthHeading id="forgot-title" kicker="ACCESS // RECOVERY" title="RECOVER" subtitle="Lost access? Send recovery link." />

      <form className="flex flex-col gap-5" onSubmit={onSubmit} noValidate>
        {alert && <Alert tone={alert.type}>{alert.message}</Alert>}

        <Field
          id="forgot-email"
          name="email"
          type="email"
          label="Email address"
          placeholder="you@example.com"
          autoComplete="email"
          icon="mail"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            setErrors({});
          }}
          error={errors.email}
          required
        />

        <Button type="submit" size="lg" loading={loading} className="w-full">
          Send link
        </Button>
      </form>

      <p className="mt-6 flex justify-center border-t border-outline-variant pt-5">
        <Link to="/login" className={authLinkClass}>
          <Icon name="arrow_back" className="text-base" /> Back to login
        </Link>
      </p>
    </section>
  );
}
