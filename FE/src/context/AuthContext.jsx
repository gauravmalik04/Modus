import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import * as endpoints from '../api/endpoints.js';
import {
  clearSession,
  getStoredUser,
  getToken,
  setStoredUser,
  setToken,
  setUnauthorizedHandler,
} from '../api/client.js';
import { validateForgotPassword, validateLogin, validateSignup } from '../lib/validation.js';

/** Error carrying a { field: message } map for the form to display. */
function fieldsError(fields) {
  const err = new Error(Object.values(fields)[0]);
  err.fields = fields;
  return err;
}

/** Maps the server's validation `details` onto err.fields. */
function withServerFields(err) {
  if (Array.isArray(err.details)) {
    err.fields = {};
    err.details.forEach((d) => {
      if (d.field) err.fields[d.field] = d.message;
    });
  }
  return err;
}

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setTokenState] = useState(getToken);
  const [user, setUser] = useState(getStoredUser);

  // Resets React state only. Callers that need the storage cleared use clearSession().
  const resetState = useCallback(() => {
    setTokenState(null);
    setUser(null);
  }, []);

  const logout = useCallback(() => {
    clearSession();
    resetState();
  }, [resetState]);

  // A 401 from any API call clears storage in the client; mirror it in state so
  // <ProtectedRoute> redirects to /login with no hard page reload.
  useEffect(() => {
    setUnauthorizedHandler(resetState);
    return () => setUnauthorizedHandler(null);
  }, [resetState]);

  // Keep several tabs in sync: signing out in one signs out the rest.
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === 'modus_token' || e.key === null) {
        setTokenState(getToken());
        setUser(getStoredUser());
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const login = useCallback(async ({ identifier, password }) => {
    const errors = validateLogin({ identifier, password });
    if (Object.keys(errors).length) throw fieldsError(errors);

    try {
      const res = await endpoints.login({ identifier, password });
      setToken(res.token);
      setStoredUser(res.user);
      setTokenState(res.token);
      setUser(res.user);
      return res;
    } catch (err) {
      throw withServerFields(err);
    }
  }, []);

  const signup = useCallback(async ({ username, email, password, confirmPassword }) => {
    const errors = validateSignup({ username, email, password, confirmPassword });
    if (Object.keys(errors).length) throw fieldsError(errors);

    try {
      // Signup does not log the user in: the form switches to the login view.
      return await endpoints.signup({ username, email, password, confirmPassword });
    } catch (err) {
      throw withServerFields(err);
    }
  }, []);

  const recoverPassword = useCallback(async ({ email }) => {
    const errors = validateForgotPassword({ email });
    if (Object.keys(errors).length) throw fieldsError(errors);

    try {
      return await endpoints.forgotPassword({ email });
    } catch (err) {
      throw withServerFields(err);
    }
  }, []);

  const value = useMemo(
    () => ({
      user,
      token,
      isAuthenticated: Boolean(token),
      login,
      signup,
      recoverPassword,
      logout,
    }),
    [user, token, login, signup, recoverPassword, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
