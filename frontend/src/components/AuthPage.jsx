import React, { useState } from 'react';
import { TrendingUp, Mail, Lock, User, Eye, EyeOff, ArrowLeft, KeyRound, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { loginUser, registerUser, forgotPassword, resetPassword } from '../api/expenseApi';
import { useAuth } from '../context/AuthContext';

// ─── Screens: 'login' | 'register' | 'forgot' | 'reset' ───────────────────────

const AuthPage = () => {
  const { login } = useAuth();
  const [screen, setScreen] = useState('login');
  const [showPassword, setShowPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  // Form states
  const [loginForm, setLoginForm]     = useState({ email: '', password: '' });
  const [registerForm, setRegisterForm] = useState({ name: '', email: '', password: '' });
  const [forgotEmail, setForgotEmail] = useState('');
  const [resetForm, setResetForm]     = useState({ email: '', resetCode: '', newPassword: '' });
  const [generatedCode, setGeneratedCode] = useState(null); // shown to user after forgot

  // ── Login ──────────────────────────────────────────────────────────────────
  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await loginUser(loginForm);
      const { token, user } = res.data.data;
      login(user, token);
      toast.success(res.data.message);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  // ── Register ───────────────────────────────────────────────────────────────
  const handleRegister = async (e) => {
    e.preventDefault();
    if (!registerForm.name.trim()) { toast.error('Name is required'); return; }
    if (registerForm.password.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    setLoading(true);
    try {
      const res = await registerUser(registerForm);
      const { token, user } = res.data.data;
      login(user, token);
      toast.success(res.data.message);
    } catch (err) {
      toast.error(err.response?.data?.message || err.response?.data?.errors?.[0]?.msg || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  // ── Forgot Password ────────────────────────────────────────────────────────
  const handleForgot = async (e) => {
    e.preventDefault();
    if (!forgotEmail) { toast.error('Enter your email'); return; }
    setLoading(true);
    try {
      const res = await forgotPassword({ email: forgotEmail });
      if (res.data.data?.resetCode) {
        setGeneratedCode(res.data.data.resetCode);
        setResetForm({ email: forgotEmail, resetCode: '', newPassword: '' });
        toast.success(`Reset code generated for ${res.data.data.name}!`);
      } else {
        toast.error('Email not found in our system.');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Request failed');
    } finally {
      setLoading(false);
    }
  };

  // ── Reset Password ─────────────────────────────────────────────────────────
  const handleReset = async (e) => {
    e.preventDefault();
    if (resetForm.newPassword.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    setLoading(true);
    try {
      const res = await resetPassword(resetForm);
      toast.success(res.data.message);
      setGeneratedCode(null);
      setScreen('login');
      setLoginForm({ email: resetForm.email, password: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Reset failed');
    } finally {
      setLoading(false);
    }
  };

  const goBack = () => { setGeneratedCode(null); setScreen('login'); };

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div style={styles.page}>
      <div style={styles.card}>

        {/* Logo */}
        <div style={styles.logo}>
          <div style={styles.logoIcon}><TrendingUp size={28} color="#fff" /></div>
          <h1 style={styles.logoText}>SmartSpend</h1>
          <p style={styles.logoSub}>AI-Powered Expense Tracker</p>
        </div>

        {/* ── LOGIN / REGISTER TABS ── */}
        {(screen === 'login' || screen === 'register') && (
          <>
            <div style={styles.tabs}>
              <button style={{ ...styles.tab, ...(screen === 'login' ? styles.activeTab : {}) }} onClick={() => setScreen('login')}>Sign In</button>
              <button style={{ ...styles.tab, ...(screen === 'register' ? styles.activeTab : {}) }} onClick={() => setScreen('register')}>Create Account</button>
            </div>

            {/* LOGIN FORM */}
            {screen === 'login' && (
              <form onSubmit={handleLogin} style={styles.form}>
                <InputField label="Email Address" icon={<Mail size={16} color="#94a3b8" />}>
                  <input style={styles.input} name="email" type="email" placeholder="you@example.com"
                    value={loginForm.email} onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })} required />
                </InputField>

                <InputField label="Password" icon={<Lock size={16} color="#94a3b8" />}>
                  <input style={{ ...styles.input, paddingRight: '2.5rem' }} name="password"
                    type={showPassword ? 'text' : 'password'} placeholder="Your password"
                    value={loginForm.password} onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })} required />
                  <EyeToggle show={showPassword} toggle={() => setShowPassword(!showPassword)} />
                </InputField>

                {/* Forgot password link */}
                <div style={{ textAlign: 'right', marginTop: '-0.5rem' }}>
                  <button type="button" style={styles.forgotLink} onClick={() => { setForgotEmail(loginForm.email); setScreen('forgot'); }}>
                    Forgot password?
                  </button>
                </div>

                <button type="submit" style={styles.submitBtn} disabled={loading}>
                  {loading ? 'Signing in...' : 'Sign In'}
                </button>
              </form>
            )}

            {/* REGISTER FORM */}
            {screen === 'register' && (
              <form onSubmit={handleRegister} style={styles.form}>
                <InputField label="Full Name" icon={<User size={16} color="#94a3b8" />}>
                  <input style={styles.input} name="name" type="text" placeholder="John Doe"
                    value={registerForm.name} onChange={(e) => setRegisterForm({ ...registerForm, name: e.target.value })} required />
                </InputField>

                <InputField label="Email Address" icon={<Mail size={16} color="#94a3b8" />}>
                  <input style={styles.input} name="email" type="email" placeholder="you@example.com"
                    value={registerForm.email} onChange={(e) => setRegisterForm({ ...registerForm, email: e.target.value })} required />
                </InputField>

                <InputField label="Password" icon={<Lock size={16} color="#94a3b8" />}>
                  <input style={{ ...styles.input, paddingRight: '2.5rem' }} name="password"
                    type={showPassword ? 'text' : 'password'} placeholder="Min. 6 characters"
                    value={registerForm.password} onChange={(e) => setRegisterForm({ ...registerForm, password: e.target.value })} required />
                  <EyeToggle show={showPassword} toggle={() => setShowPassword(!showPassword)} />
                </InputField>

                <button type="submit" style={styles.submitBtn} disabled={loading}>
                  {loading ? 'Creating account...' : 'Create Account'}
                </button>
              </form>
            )}
          </>
        )}

        {/* ── FORGOT PASSWORD SCREEN ── */}
        {screen === 'forgot' && !generatedCode && (
          <>
            <div style={styles.screenHeader}>
              <div style={styles.screenIcon}><KeyRound size={24} color="#6366f1" /></div>
              <h2 style={styles.screenTitle}>Forgot Password?</h2>
              <p style={styles.screenSub}>Enter your email and we'll generate a reset code for you.</p>
            </div>

            <form onSubmit={handleForgot} style={styles.form}>
              <InputField label="Email Address" icon={<Mail size={16} color="#94a3b8" />}>
                <input style={styles.input} type="email" placeholder="you@example.com"
                  value={forgotEmail} onChange={(e) => setForgotEmail(e.target.value)} required />
              </InputField>

              <button type="submit" style={styles.submitBtn} disabled={loading}>
                {loading ? 'Generating code...' : 'Get Reset Code'}
              </button>
            </form>

            <button style={styles.backBtn} onClick={goBack}>
              <ArrowLeft size={15} /> Back to Sign In
            </button>
          </>
        )}

        {/* ── RESET CODE DISPLAY + RESET FORM ── */}
        {screen === 'forgot' && generatedCode && (
          <>
            <div style={styles.screenHeader}>
              <div style={styles.screenIcon}><ShieldCheck size={24} color="#10b981" /></div>
              <h2 style={styles.screenTitle}>Reset Code Generated</h2>
              <p style={styles.screenSub}>Use the code below to set your new password. Valid for 15 minutes.</p>
            </div>

            {/* Code display box */}
            <div style={styles.codeBox}>
              <p style={styles.codeLabel}>Your Reset Code</p>
              <div style={styles.codeValue}>{generatedCode}</div>
              <p style={styles.codeNote}>Copy this code and enter it below</p>
            </div>

            <form onSubmit={handleReset} style={styles.form}>
              <InputField label="Reset Code" icon={<KeyRound size={16} color="#94a3b8" />}>
                <input style={styles.input} type="text" placeholder="Enter 6-digit code"
                  value={resetForm.resetCode} onChange={(e) => setResetForm({ ...resetForm, resetCode: e.target.value })} required />
              </InputField>

              <InputField label="New Password" icon={<Lock size={16} color="#94a3b8" />}>
                <input style={{ ...styles.input, paddingRight: '2.5rem' }}
                  type={showNewPassword ? 'text' : 'password'} placeholder="Min. 6 characters"
                  value={resetForm.newPassword} onChange={(e) => setResetForm({ ...resetForm, newPassword: e.target.value })} required />
                <EyeToggle show={showNewPassword} toggle={() => setShowNewPassword(!showNewPassword)} />
              </InputField>

              <button type="submit" style={{ ...styles.submitBtn, background: 'linear-gradient(135deg, #10b981, #059669)' }} disabled={loading}>
                {loading ? 'Resetting...' : 'Reset Password'}
              </button>
            </form>

            <button style={styles.backBtn} onClick={goBack}>
              <ArrowLeft size={15} /> Back to Sign In
            </button>
          </>
        )}

        {/* Bottom switch link */}
        {(screen === 'login' || screen === 'register') && (
          <p style={styles.switchText}>
            {screen === 'login' ? "Don't have an account? " : 'Already have an account? '}
            <button style={styles.switchBtn} onClick={() => setScreen(screen === 'login' ? 'register' : 'login')}>
              {screen === 'login' ? 'Sign up free' : 'Sign in'}
            </button>
          </p>
        )}

      </div>
    </div>
  );
};

// ── Small reusable components ──────────────────────────────────────────────────

const InputField = ({ label, icon, children }) => (
  <div style={styles.field}>
    <label style={styles.label}>{label}</label>
    <div style={styles.inputWrap}>
      <span style={styles.inputIcon}>{icon}</span>
      {children}
    </div>
  </div>
);

const EyeToggle = ({ show, toggle }) => (
  <button type="button" style={styles.eyeBtn} onClick={toggle}>
    {show ? <EyeOff size={16} color="#94a3b8" /> : <Eye size={16} color="#94a3b8" />}
  </button>
);

// ── Styles ─────────────────────────────────────────────────────────────────────

const styles = {
  page: {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    padding: '1rem',
  },
  card: {
    background: '#fff', borderRadius: '24px', padding: '2.5rem',
    width: '100%', maxWidth: '420px',
    boxShadow: '0 25px 50px rgba(0,0,0,0.15)',
  },
  logo: { textAlign: 'center', marginBottom: '2rem' },
  logoIcon: {
    width: '64px', height: '64px',
    background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
    borderRadius: '18px', display: 'inline-flex',
    alignItems: 'center', justifyContent: 'center',
    marginBottom: '0.75rem',
    boxShadow: '0 8px 20px rgba(99,102,241,0.35)',
  },
  logoText: { fontSize: '1.75rem', fontWeight: 800, color: '#1e293b', margin: 0 },
  logoSub: { color: '#94a3b8', fontSize: '0.875rem', marginTop: '0.25rem' },
  tabs: {
    display: 'flex', background: '#f1f5f9',
    borderRadius: '12px', padding: '4px', marginBottom: '1.75rem',
  },
  tab: {
    flex: 1, padding: '0.625rem', border: 'none',
    background: 'transparent', borderRadius: '9px',
    fontSize: '0.875rem', fontWeight: 500, color: '#64748b',
    cursor: 'pointer', transition: 'all 0.2s', fontFamily: 'inherit',
  },
  activeTab: {
    background: '#fff', color: '#6366f1', fontWeight: 600,
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
  },
  screenHeader: { textAlign: 'center', marginBottom: '1.5rem' },
  screenIcon: {
    width: '56px', height: '56px', background: '#f0fdf4',
    borderRadius: '16px', display: 'inline-flex',
    alignItems: 'center', justifyContent: 'center', marginBottom: '0.75rem',
  },
  screenTitle: { fontSize: '1.3rem', fontWeight: 700, color: '#1e293b', margin: '0 0 0.4rem' },
  screenSub: { color: '#64748b', fontSize: '0.875rem', lineHeight: 1.5 },
  form: { display: 'flex', flexDirection: 'column', gap: '1rem' },
  field: { display: 'flex', flexDirection: 'column', gap: '0.375rem' },
  label: {
    fontSize: '0.78rem', fontWeight: 600, color: '#475569',
    textTransform: 'uppercase', letterSpacing: '0.05em',
  },
  inputWrap: { position: 'relative', display: 'flex', alignItems: 'center' },
  inputIcon: { position: 'absolute', left: '0.875rem', display: 'flex', pointerEvents: 'none' },
  input: {
    width: '100%', padding: '0.7rem 0.875rem 0.7rem 2.5rem',
    border: '1.5px solid #e2e8f0', borderRadius: '10px',
    fontSize: '0.9rem', color: '#1e293b', outline: 'none',
    fontFamily: 'inherit', background: '#f8fafc',
    transition: 'border-color 0.15s', boxSizing: 'border-box',
  },
  eyeBtn: {
    position: 'absolute', right: '0.875rem',
    background: 'none', border: 'none', cursor: 'pointer', display: 'flex', padding: 0,
  },
  submitBtn: {
    padding: '0.8rem',
    background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
    color: '#fff', border: 'none', borderRadius: '12px',
    fontSize: '1rem', fontWeight: 600, cursor: 'pointer',
    marginTop: '0.25rem', fontFamily: 'inherit',
    boxShadow: '0 4px 15px rgba(99,102,241,0.35)',
    transition: 'opacity 0.15s',
  },
  forgotLink: {
    background: 'none', border: 'none', color: '#6366f1',
    fontSize: '0.82rem', fontWeight: 500, cursor: 'pointer',
    fontFamily: 'inherit', padding: 0,
  },
  codeBox: {
    background: 'linear-gradient(135deg, #f0fdf4, #dcfce7)',
    border: '2px solid #86efac', borderRadius: '14px',
    padding: '1.25rem', textAlign: 'center', marginBottom: '1.25rem',
  },
  codeLabel: { fontSize: '0.75rem', fontWeight: 600, color: '#166534', textTransform: 'uppercase', letterSpacing: '0.08em', margin: '0 0 0.5rem' },
  codeValue: {
    fontSize: '2rem', fontWeight: 800, color: '#15803d',
    letterSpacing: '0.3em', fontFamily: 'monospace',
  },
  codeNote: { fontSize: '0.75rem', color: '#4ade80', marginTop: '0.4rem', margin: '0.4rem 0 0' },
  backBtn: {
    display: 'flex', alignItems: 'center', gap: '0.4rem',
    margin: '1.25rem auto 0', background: 'none', border: 'none',
    color: '#64748b', fontSize: '0.875rem', cursor: 'pointer',
    fontFamily: 'inherit', fontWeight: 500,
  },
  switchText: { textAlign: 'center', marginTop: '1.5rem', color: '#64748b', fontSize: '0.875rem' },
  switchBtn: {
    background: 'none', border: 'none', color: '#6366f1',
    fontWeight: 600, cursor: 'pointer', fontSize: '0.875rem', fontFamily: 'inherit',
  },
};

export default AuthPage;
