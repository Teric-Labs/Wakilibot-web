import React, { useState } from 'react';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Link,
  TextField,
  Typography,
} from '@mui/material';
import WakilibotLogo from './WakilibotLogo';
import { tokens } from '../styles/theme';
import api from '../services/api';

const MIN_PASSWORD = 8;

/**
 * Two-step password reset.
 *  - No resetToken: ask for the email, backend emails a single-use link.
 *  - resetToken (from the ?reset_token= link): choose a new password.
 * The request step never reveals whether an email is registered.
 */
const PasswordResetRequest = ({ resetToken, onBack, onDone }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  const requestLink = async (e) => {
    e.preventDefault();
    setError('');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Enter a valid email address.');
      return;
    }
    setLoading(true);
    try {
      await api.requestPasswordReset(email.trim());
      setSent(true);
    } catch (err) {
      setError(err.response?.data?.detail || 'Could not send the reset email. Try again in a minute.');
    } finally {
      setLoading(false);
    }
  };

  const setNewPassword = async (e) => {
    e.preventDefault();
    setError('');
    if (password.length < MIN_PASSWORD) {
      setError(`Use at least ${MIN_PASSWORD} characters.`);
      return;
    }
    if (password !== confirm) {
      setError('The two passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      await api.resetPassword(resetToken, password, confirm);
      setDone(true);
    } catch (err) {
      setError(err.response?.data?.detail || 'This reset link is invalid or has expired. Request a new one.');
    } finally {
      setLoading(false);
    }
  };

  const heading = resetToken ? 'Choose a new password' : 'Reset your password';
  let body;
  if (done) {
    body = (
      <>
        <Alert severity="success" sx={{ mb: 2 }}>Your password has been changed. Sign in with the new password.</Alert>
        <Button fullWidth variant="contained" size="large" onClick={onDone}>Go to sign in</Button>
      </>
    );
  } else if (sent) {
    body = (
      <Alert severity="info">
        If an account exists for {email.trim()}, we have emailed a link to reset the password. The link works once and expires in 1 hour.
      </Alert>
    );
  } else if (resetToken) {
    body = (
      <Box component="form" onSubmit={setNewPassword} noValidate>
        <TextField id="reset-new-password" fullWidth label="New password" type="password" value={password}
          onChange={(e) => setPassword(e.target.value)} sx={{ mb: 2 }} autoComplete="new-password" autoFocus />
        <TextField id="reset-confirm-password" fullWidth label="Confirm new password" type="password" value={confirm}
          onChange={(e) => setConfirm(e.target.value)} sx={{ mb: 2.5 }} autoComplete="new-password" />
        <Button type="submit" fullWidth variant="contained" size="large" disabled={loading} sx={{ py: 1.35 }}>
          {loading ? <CircularProgress size={22} color="inherit" /> : 'Save new password'}
        </Button>
      </Box>
    );
  } else {
    body = (
      <Box component="form" onSubmit={requestLink} noValidate>
        <TextField id="reset-email" fullWidth label="Email address" type="email" value={email}
          onChange={(e) => setEmail(e.target.value)} sx={{ mb: 2.5 }} autoComplete="email" autoFocus />
        <Button type="submit" fullWidth variant="contained" size="large" disabled={loading} sx={{ py: 1.35 }}>
          {loading ? <CircularProgress size={22} color="inherit" /> : 'Email me a reset link'}
        </Button>
      </Box>
    );
  }

  return (
    <Box sx={{ minHeight: '100vh', background: tokens.paper, display: 'flex', alignItems: 'center', justifyContent: 'center', px: 2, py: 6 }}>
      <Box sx={{ width: '100%', maxWidth: 400 }}>
        <Box sx={{ display: 'flex', justifyContent: 'center', mb: 4 }}>
          <WakilibotLogo size={48} showText onClick={onBack} />
        </Box>
        <Typography sx={{ fontFamily: '"Fraunces", Georgia, serif', fontSize: '1.75rem', fontWeight: 600, textAlign: 'center', mb: 3, color: tokens.navy }}>
          {heading}
        </Typography>
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        {body}
        <Box sx={{ textAlign: 'center', mt: 3 }}>
          <Link component="button" type="button" onClick={onBack} underline="hover" sx={{ color: tokens.muted, fontSize: '0.9rem' }}>
            ← Back to sign in
          </Link>
        </Box>
      </Box>
    </Box>
  );
};

export default PasswordResetRequest;
