import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, KeyRound } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const DEMO_CREDENTIALS = {
  email: 'admin@restohub.com',
  password: 'Admin@123',
};

export default function AdminLoginPage() {
  const [email, setEmail] = useState(DEMO_CREDENTIALS.email);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    try {
      await login(email, password);
      navigate('/admin');
    } catch {
      setError('Invalid admin email or password.');
    }
  };

  const handleFillDemo = () => {
    setEmail(DEMO_CREDENTIALS.email);
    setPassword(DEMO_CREDENTIALS.password);
    setError('');
  };

  return (
    <main className="mx-auto max-w-sm px-4 py-16">
      <div className="card p-7">
        <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl border border-brand/30 bg-brand/15 text-brand">
          <ShieldCheck className="h-5 w-5" />
        </div>
        <h1 className="text-2xl font-bold">Admin Sign In</h1>
        <p className="mt-1 text-xs text-secondary">
          Access live SignalR alerts, bookings, and order management.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-3.5">
          {error && <p className="alert-error text-xs">{error}</p>}
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Admin Email"
            className="input-field"
          />
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            className="input-field"
          />
          <button type="submit" className="btn-primary w-full py-3">
            Sign In
          </button>
        </form>

        <div className="mt-5 rounded-xl border border-dashed border-brand/30 bg-brand/5 p-3.5 text-xs">
          <div className="mb-2 flex items-center gap-1.5 font-semibold text-brand">
            <KeyRound className="h-3.5 w-3.5" />
            <span>Demo Admin Access</span>
          </div>
          <div className="space-y-1 text-secondary">
            <p>
              Email: <span className="font-mono font-medium text-primary">{DEMO_CREDENTIALS.email}</span>
            </p>
            <p>
              Password: <span className="font-mono font-medium text-primary">{DEMO_CREDENTIALS.password}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={handleFillDemo}
            className="mt-3 w-full rounded-lg border border-brand/30 px-3 py-1.5 text-xs font-medium text-brand transition hover:bg-brand/10"
          >
            Fill Demo Credentials
          </button>
        </div>
      </div>
    </main>
  );
}