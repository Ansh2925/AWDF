import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password.trim()) {
      setError('Email and password are required.');
      return;
    }

    if (isRegister && (!name.trim() || !/^\d{10}$/.test(phone.trim()))) {
      setError('Please enter your name and a valid 10-digit phone number.');
      return;
    }

    // Task 1 local session simulation (replaced with Express API calls in Task 2)
    const assignedRole = email.toLowerCase().includes('doctor') ? 'doctor' : 'patient';
    const displayName = name.trim() || email.split('@')[0];

    login({ id: 'demo-user', name: displayName, email, role: assignedRole }, 'demo-jwt-token');
    navigate(assignedRole === 'doctor' ? '/doctor' : '/my-appointments');
  }

  return (
    <section className="card">
      <h1>{isRegister ? 'Patient Registration' : 'MediSlot Login'}</h1>
      <p>
        {isRegister
          ? 'Create a patient account to book and manage clinic appointments.'
          : 'Sign in to book appointments or view your scheduled visits.'}
      </p>

      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      <form className="form-stack" onSubmit={handleSubmit}>
        {isRegister && (
          <>
            <div className="form-group">
              <label htmlFor="name">Full Name</label>
              <input
                id="name"
                name="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                autocomplete="name"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="phone">Phone (10 digits)</label>
              <input
                id="phone"
                name="phone"
                type="tel"
                inputMode="numeric"
                pattern="\d{10}"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                autocomplete="tel"
                required
              />
            </div>
          </>
        )}

        <div className="form-group">
          <label htmlFor="email">Email Address</label>
          <input
            id="email"
            name="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autocomplete="email"
            autoCapitalize="none"
            spellCheck={false}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="password">Password</label>
          <input
            id="password"
            name="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autocomplete={isRegister ? 'new-password' : 'current-password'}
            required
          />
        </div>

        <button type="submit" className="btn btn-primary">
          {isRegister ? 'Register as Patient' : 'Sign In'}
        </button>
      </form>

      <p style={{ marginTop: '1rem' }}>
        {isRegister ? 'Already have an account? ' : 'New patient? '}
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => {
            setIsRegister((prev) => !prev);
            setError('');
          }}
        >
          {isRegister ? 'Switch to Login' : 'Create Patient Account'}
        </button>
      </p>
    </section>
  );
}
