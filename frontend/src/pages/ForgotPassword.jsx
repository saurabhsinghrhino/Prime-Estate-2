import React, { useState } from 'react';
import { Landmark, Loader2, CheckCircle } from 'lucide-react';
import axios from 'axios';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess(false);

    try {
      await axios.post('/api/auth/forgot-password', { email });
      setSuccess(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Password reset request failed.');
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
          <h2 className="font-serif text-2xl tracking-widest text-white uppercase">RESET PASSWORD</h2>
          <p className="text-[10px] text-gray-500 tracking-[0.2em] font-bold uppercase">ENTER REGISTERED EMAIL</p>
        </div>

        {success ? (
          <div className="p-6 border border-gold/30 bg-gold/5 rounded text-center text-xs text-gold font-sans space-y-3">
            <CheckCircle className="h-8 w-8 text-gold mx-auto" />
            <p className="font-bold tracking-wide text-sm uppercase">Verification Link Sent</p>
            <p className="text-[10px] text-gray-400 leading-relaxed">
              We have dispatched a secure password recovery token to your inbox. Please follow the instructions to set a new credential within 10 minutes.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="p-3 bg-red-950/20 border border-red-900/50 rounded text-center text-xs text-red-400 font-sans">
                {error}
              </div>
            )}

            <div className="space-y-1">
              <label className="text-[10px] text-gray-400 font-bold tracking-wider uppercase block">EMAIL ADDRESS</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="concierge@primeestate.com"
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
                'DISPATCH TOKEN'
              )}
            </button>
          </form>
        )}

      </div>
    </div>
  );
};

export default ForgotPassword;
