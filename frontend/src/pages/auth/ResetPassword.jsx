import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Lock, Eye, EyeOff, CheckCircle2, AlertTriangle } from 'lucide-react';
import api from '../../services/api.js';

export default function ResetPassword() {
  const [params]   = useSearchParams();
  const navigate   = useNavigate();
  const token      = params.get('token') || '';

  const [password,  setPassword]  = useState('');
  const [confirm,   setConfirm]   = useState('');
  const [showPw,    setShowPw]    = useState(false);
  const [loading,   setLoading]   = useState(false);
  const [success,   setSuccess]   = useState(false);
  const [error,     setError]     = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (password.length < 6) { setError('Password must be at least 6 characters.'); return; }
    if (password !== confirm) { setError('Passwords do not match.'); return; }
    if (!token) { setError('Invalid reset link. Please request a new one.'); return; }

    setLoading(true);
    try {
      await api.post('/auth/reset-password', { token, password });
      setSuccess(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to reset password. The link may have expired.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-950 via-indigo-800 to-purple-900 p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-700 to-indigo-500 px-8 py-6 text-white text-center">
          <div className="w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center mx-auto mb-3">
            <Lock className="w-7 h-7" />
          </div>
          <h1 className="text-xl font-bold">Reset Password</h1>
          <p className="text-indigo-200 text-sm mt-1">Oracle RMS London North</p>
        </div>

        <div className="px-8 py-7">
          {success ? (
            <div className="text-center space-y-4">
              <div className="w-14 h-14 rounded-full bg-emerald-100 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8 text-emerald-600" />
              </div>
              <h2 className="text-lg font-bold text-gray-800">Password Reset!</h2>
              <p className="text-sm text-gray-500">Your password has been updated. You can now log in with your new password.</p>
              <button onClick={() => navigate('/login')} className="btn-primary w-full justify-center mt-2">
                Go to Login
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {!token && (
                <div className="p-3 bg-amber-50 border border-amber-200 text-amber-800 text-sm rounded-xl flex gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  Invalid or missing reset token. Please use the link from your email.
                </div>
              )}

              {error && (
                <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl">
                  {error}
                </div>
              )}

              <div>
                <label className="label">New Password</label>
                <div className="relative">
                  <input
                    type={showPw ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="input pr-10"
                    placeholder="At least 6 characters"
                    required
                    autoFocus
                  />
                  <button type="button" onClick={() => setShowPw((s) => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                    {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="label">Confirm New Password</label>
                <input
                  type={showPw ? 'text' : 'password'}
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  className={`input ${confirm && confirm !== password ? 'input-error' : ''}`}
                  placeholder="Re-enter password"
                  required
                />
                {confirm && confirm !== password && (
                  <p className="field-error">Passwords do not match</p>
                )}
              </div>

              {/* Strength hints */}
              <div className="flex gap-1.5">
                {[6, 8, 12].map((len) => (
                  <div key={len} className={`h-1 flex-1 rounded-full transition-colors ${
                    password.length >= len ? 'bg-indigo-500' : 'bg-gray-200'
                  }`} />
                ))}
              </div>

              <button type="submit" disabled={loading || !token} className="btn-primary w-full justify-center">
                {loading ? 'Resetting…' : 'Reset Password'}
              </button>

              <button type="button" onClick={() => navigate('/login')}
                className="w-full text-sm text-gray-400 hover:text-gray-600 transition-colors text-center">
                Back to Login
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
