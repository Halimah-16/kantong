import { useState } from 'react';
import { isConfigured, supabase } from '../lib/supabase.js';

export default function AuthScreen({ onDemo }) {
  const [mode, setMode] = useState('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setMessage(null);
    const credentials = { email: email.trim(), password };
    const { data, error } =
      mode === 'signup'
        ? await supabase.auth.signUp(credentials)
        : await supabase.auth.signInWithPassword(credentials);
    setBusy(false);

    if (error) setMessage({ type: 'error', text: error.message });
    else if (mode === 'signup' && !data.session) {
      setMessage({ type: 'info', text: 'Account created. Check your email to confirm it, then sign in.' });
    }
  }

  return (
    <div className="auth">
      <div className="auth-copy">
        <span className="wordmark">
          <span className="coin" aria-hidden="true">K</span>
          Kantong
        </span>
        <h1>Know where your allowance goes.</h1>
        <p>
          Log what you spend, give every category a budget, and see how much you can spend each day
          until the month ends. Save towards a goal along the way.
        </p>
        <button type="button" className="btn btn-gold" onClick={onDemo}>
          Try the demo
        </button>
        <p className="auth-hint">No account needed. The demo uses sample data.</p>
      </div>

      <form className="panel-dark" onSubmit={submit}>
        <h2>{mode === 'signup' ? 'Create your account' : 'Sign in'}</h2>

        {!isConfigured && (
          <p className="form-status error">
            Accounts are not set up in this copy yet. Add your Supabase keys to the .env file (see the
            README), or try the demo.
          </p>
        )}

        <label className="field">
          <span>Email</span>
          <input
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={!isConfigured}
          />
        </label>
        <label className="field">
          <span>Password</span>
          <input
            type="password"
            required
            minLength={6}
            autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={!isConfigured}
          />
        </label>

        <button type="submit" className="btn btn-gold btn-block" disabled={!isConfigured || busy}>
          {busy ? 'Please wait…' : mode === 'signup' ? 'Create account' : 'Sign in'}
        </button>

        {message && (
          <p role="status" className={`form-status ${message.type}`}>
            {message.text}
          </p>
        )}

        <button
          type="button"
          className="link-btn on-dark"
          onClick={() => {
            setMode(mode === 'signup' ? 'signin' : 'signup');
            setMessage(null);
          }}
        >
          {mode === 'signup' ? 'I already have an account' : 'Create a new account'}
        </button>
      </form>
    </div>
  );
}
