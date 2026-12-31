import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AdminLoginPage() {
  const [email, setEmail] = useState('admin@restohub.com');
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
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Admin Email" className="input-field" />
          <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" className="input-field" />
          <button type="submit" className="btn-primary w-full py-3">Sign In</button>
        </form>
      </div>
    </main>
  );
}