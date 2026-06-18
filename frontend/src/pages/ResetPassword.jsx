import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { Landmark, Loader2, CheckCircle } from 'lucide-react';
import axios from 'axios';
import { loadUser } from '../store/slices/authSlice.js';

const ResetPassword = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setLoading(true);

    try {
      const res = await axios.put(`/api/auth/reset-password/${token}`, { password });
      
      // Save token to local storage and configure headers
      if (res.data.token) {
        localStorage.setItem('token', res.data.token);
        axios.defaults.headers.common['Authorization'] = `Bearer ${res.data.token}`;
      }

      setSuccess(true);
      
      // Reload current user state
      dispatch(loadUser());

      setTimeout(() => {
        navigate('/');
      }, 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to reset password. Token may be invalid or expired.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-dark min-h-screen text-white font-sans flex items-center justify-center px-6 md:px-12 pt-20">
      <div className="max-w-md w-full glass-panel border border-dark-border p-8 rounded-lg shadow-2xl space-y-8">
        
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="flex justify-center mb-2">
            <Landmark className="h-10 w-10 text-gold" />
          </div>
          <h2 className="font-serif text-2xl tracking-widest text-white uppercase">NEW PASSWORD</h2>
          <p className="text-[10px] text-gray-500 tracking-[0.2em] font-bold uppercase">ENTER NEW CREDENTIALS</p>
        </div>

        {success ? (
          <div className="p-6 border border-gold/30 bg-gold/5 rounded text-center text-xs text-gold font-sans space-y-3">
            <CheckCircle className="h-8 w-8 text-gold mx-auto animate-bounce" />
            <p className="font-bold tracking-wide text-sm uppercase">PASSWORD SECURED</p>
            <p className="text-[10px] text-gray-400">
              Your password has been successfully updated. Logging you in and redirecting to the main dashboard...
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="p-3 bg-red-950/20 border border-red-900/50 rounded text-center text-xs text-red-400 font-sans">
                {error}
              </div>
            )}

            {/* Password */}
            <div className="space-y-1">
              <label className="text-[10px] text-gray-400 font-bold tracking-wider uppercase block">NEW PASSWORD</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-dark-lighter border border-dark-border rounded p-3 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-gold"
              />
            </div>

            {/* Confirm Password */}
            <div className="space-y-1">
              <label className="text-[10px] text-gray-400 font-bold tracking-wider uppercase block">CONFIRM NEW PASSWORD</label>
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-dark-lighter border border-dark-border rounded p-3 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-gold"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gold hover:bg-gold-light text-dark font-sans font-bold text-xs tracking-widest py-3.5 rounded uppercase transition-all flex items-center justify-center gap-2 shadow-lg shadow-gold/5"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin text-dark" />
              ) : (
                'UPDATE PASSWORD'
              )}
            </button>
          </form>
        )}

      </div>
    </div>
  );
};

export default ResetPassword;
