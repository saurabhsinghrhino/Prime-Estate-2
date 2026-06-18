import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { Landmark, Loader2, ArrowRight } from 'lucide-react';
import { registerUser, clearError } from '../store/slices/authSlice.js';

// Zod Registration Schema
const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().min(1, 'Email is required').email('Invalid email address'),
  phoneNumber: z.string().min(10, 'Phone number must be at least 10 digits'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  role: z.enum(['customer', 'owner']),
});

const Register = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error, isAuthenticated, user } = useSelector((state) => state.auth);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      role: 'customer',
    },
  });

  // Redirect if logged in
  useEffect(() => {
    if (isAuthenticated && user) {
      if (user.role === 'admin') navigate('/admin');
      else if (user.role === 'owner') navigate('/owner');
      else navigate('/dashboard');
    }
  }, [isAuthenticated, user, navigate]);

  // Clean error on mount
  useEffect(() => {
    dispatch(clearError());
  }, [dispatch]);

  const onSubmit = (data) => {
    dispatch(registerUser(data));
  };

  return (
    <div className="bg-dark min-h-screen text-white font-sans flex items-center justify-center px-6 md:px-12 pt-24 pb-12">
      <div className="max-w-md w-full glass-panel border border-dark-border p-8 rounded-lg shadow-2xl space-y-8">
        
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="flex justify-center mb-2">
            <Landmark className="h-10 w-10 text-gold" />
          </div>
          <h2 className="font-serif text-2xl tracking-widest text-white uppercase">PRIME ESTATE</h2>
          <p className="text-[10px] text-gray-500 tracking-[0.2em] font-bold uppercase">CREATE AN ACCOUNT</p>
        </div>

        {error && (
          <div className="p-3 bg-red-950/20 border border-red-900/50 rounded text-center text-xs text-red-400 font-sans">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          
          {/* Role Choice */}
          <div className="space-y-1">
            <label className="text-[10px] text-gray-400 font-bold tracking-wider uppercase block mb-1">ACCOUNT TYPE</label>
            <div className="grid grid-cols-2 gap-2">
              <label className="flex items-center justify-center gap-2 border border-dark-border bg-dark-lighter p-3 rounded cursor-pointer text-xs font-sans text-gray-300 select-none hover:border-gold/30">
                <input
                  type="radio"
                  value="customer"
                  {...register('role')}
                  className="accent-gold h-4 w-4"
                />
                Client / Buyer
              </label>
              <label className="flex items-center justify-center gap-2 border border-dark-border bg-dark-lighter p-3 rounded cursor-pointer text-xs font-sans text-gray-300 select-none hover:border-gold/30">
                <input
                  type="radio"
                  value="owner"
                  {...register('role')}
                  className="accent-gold h-4 w-4"
                />
                Property Owner
              </label>
            </div>
            {errors.role && <p className="text-red-400 text-[10px] mt-1">{errors.role.message}</p>}
          </div>

          {/* Name input */}
          <div className="space-y-1">
            <label className="text-[10px] text-gray-400 font-bold tracking-wider uppercase block">FULL NAME</label>
            <input
              type="text"
              placeholder="Alistair Vance"
              {...register('name')}
              className="w-full bg-dark-lighter border border-dark-border rounded p-3 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-gold"
            />
            {errors.name && <p className="text-red-400 text-[10px] mt-1">{errors.name.message}</p>}
          </div>

          {/* Email input */}
          <div className="space-y-1">
            <label className="text-[10px] text-gray-400 font-bold tracking-wider uppercase block">EMAIL ADDRESS</label>
            <input
              type="email"
              placeholder="concierge@primeestate.com"
              {...register('email')}
              className="w-full bg-dark-lighter border border-dark-border rounded p-3 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-gold"
            />
            {errors.email && <p className="text-red-400 text-[10px] mt-1">{errors.email.message}</p>}
          </div>

          {/* Phone input */}
          <div className="space-y-1">
            <label className="text-[10px] text-gray-400 font-bold tracking-wider uppercase block">PHONE NUMBER</label>
            <input
              type="tel"
              placeholder="+1 (310) 555-0190"
              {...register('phoneNumber')}
              className="w-full bg-dark-lighter border border-dark-border rounded p-3 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-gold"
            />
            {errors.phoneNumber && <p className="text-red-400 text-[10px] mt-1">{errors.phoneNumber.message}</p>}
          </div>

          {/* Password input */}
          <div className="space-y-1">
            <label className="text-[10px] text-gray-400 font-bold tracking-wider uppercase block">PASSWORD</label>
            <input
              type="password"
              placeholder="••••••••"
              {...register('password')}
              className="w-full bg-dark-lighter border border-dark-border rounded p-3 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-gold"
            />
            {errors.password && <p className="text-red-400 text-[10px] mt-1">{errors.password.message}</p>}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gold hover:bg-gold-light text-dark font-sans font-bold text-xs tracking-widest py-3.5 rounded uppercase transition-all flex items-center justify-center gap-2 shadow-lg shadow-gold/5 mt-2"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin text-dark" />
            ) : (
              <>REGISTER <ArrowRight className="h-4 w-4" /></>
            )}
          </button>
        </form>

        <div className="text-center text-xs text-gray-500 font-sans border-t border-dark-border pt-6">
          Already registered?{' '}
          <Link to="/login" className="text-gold font-bold hover:text-white transition-colors">
            Sign In here
          </Link>
        </div>

      </div>
    </div>
  );
};

export default Register;
