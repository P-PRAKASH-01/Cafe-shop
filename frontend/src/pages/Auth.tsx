import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  Coffee, ShieldAlert, Mail, Lock, User, Phone, CheckCircle
} from 'lucide-react';
import { motion } from 'framer-motion';

export const Auth: React.FC = () => {
  const navigate = useNavigate();
  const { login, register, googleLogin, user } = useAuth();

  // Redirect if already logged in
  useEffect(() => {
    if (user) {
      navigate('/profile');
    }
  }, [user, navigate]);

  const [isLogin, setIsLogin] = useState(true);
  const [forgotPassword, setForgotPassword] = useState(false);

  // Form Fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [referralCode, setReferralCode] = useState('');
  
  // States
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [pwdStrength, setPwdStrength] = useState(0);

  // OTP Validation flow
  const [otpStep, setOtpStep] = useState(false);
  const [otpCode, setOtpCode] = useState('');

  // Password strength check
  useEffect(() => {
    if (!password) {
      setPwdStrength(0);
      return;
    }
    let score = 0;
    if (password.length >= 6) score += 1;
    if (password.length >= 10) score += 1;
    if (/[A-Z]/.test(password)) score += 1;
    if (/[0-9]/.test(password)) score += 1;
    if (/[^A-Za-z0-9]/.test(password)) score += 1;
    setPwdStrength(score);
  }, [password]);

  const getStrengthText = () => {
    if (pwdStrength <= 1) return { label: 'Weak 🔴', color: 'bg-red-500' };
    if (pwdStrength <= 3) return { label: 'Medium 🟡', color: 'bg-yellow-500' };
    return { label: 'Strong 🟢', color: 'bg-green-500' };
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (forgotPassword) {
        // Mock Send Forgot Password
        alert('Reset instructions sent to your email.');
        setForgotPassword(false);
      } else if (isLogin) {
        await login(email, password);
        navigate('/');
      } else {
        // Register flow -> Trigger OTP Verification screen first for safety
        if (!otpStep) {
          setOtpStep(true);
          setLoading(false);
          return;
        }

        // Validate OTP (mocked)
        if (otpCode !== '1234') {
          setError('Invalid OTP code. Please enter 1234 for sandbox demo.');
          setLoading(false);
          return;
        }

        await register(name, email, password, phone, referralCode);
        navigate('/');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Authentication failed. Please verify credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleMockGoogleLogin = async () => {
    setLoading(true);
    try {
      await googleLogin('sandboxed.customer@gmail.com', 'Google Customer', 'google_102030');
      navigate('/');
    } catch (err) {
      setError('Google Sign-In failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-coffee-light/20 dark:bg-transparent">
      <div className="max-w-md w-full bg-white dark:bg-coffee-deep p-8 rounded-3xl border border-coffee-medium/10 shadow-premium space-y-6 text-left">
        {/* Header */}
        <div className="text-center space-y-2">
          <Coffee className="h-10 w-10 text-coffee-dark dark:text-coffee-medium mx-auto animate-float-slow" />
          <h2 className="text-3xl font-heading font-extrabold text-coffee-dark dark:text-coffee-medium">
            {forgotPassword ? 'Reset Password' : isLogin ? 'Welcome Back' : 'Create Account'}
          </h2>
          <p className="text-xs text-text-primary/60 dark:text-gray-400 font-light">
            {forgotPassword 
              ? 'Enter email to receive instructions' 
              : isLogin 
                ? 'Enjoy fresh premium espresso brewed daily' 
                : 'Join our Coffee Club and earn reward points'}
          </p>
        </div>

        {/* Auth Forms */}
        <form onSubmit={handleAuthSubmit} className="space-y-4">
          
          {/* OTP Validation Panel (Register only) */}
          {otpStep && !isLogin && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-4 bg-coffee-light/60 dark:bg-coffee-medium/5 border border-coffee-medium/20 rounded-2xl space-y-3"
            >
              <h4 className="text-xs font-bold text-coffee-dark dark:text-coffee-medium uppercase tracking-wider flex items-center space-x-1">
                <CheckCircle className="h-4 w-4 text-green-500" />
                <span>Verify OTP Number</span>
              </h4>
              <p className="text-xs text-text-primary/60">An OTP code has been sent to your email. Enter code <b>1234</b> for sandbox simulation:</p>
              <input
                type="text"
                placeholder="Enter 4-digit code"
                required
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value)}
                className="w-full text-center px-4 py-2 border border-coffee-medium/20 rounded-xl dark:bg-coffee-deep text-sm font-semibold tracking-widest focus:outline-none focus:border-coffee-dark"
              />
            </motion.div>
          )}

          {!otpStep && (
            <>
              {/* Name (Register only) */}
              {!isLogin && !forgotPassword && (
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-text-primary/60">Full Name</label>
                  <div className="relative">
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. John Doe"
                      className="w-full pl-10 pr-4 py-2 text-sm border border-coffee-medium/20 rounded-xl dark:bg-coffee-deep focus:outline-none focus:border-coffee-dark"
                    />
                    <User className="absolute left-3.5 top-3 h-4 w-4 text-text-primary/40" />
                  </div>
                </div>
              )}

              {/* Email */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-text-primary/60">Email Address</label>
                <div className="relative">
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="e.g. coffee.lover@gmail.com"
                    className="w-full pl-10 pr-4 py-2 text-sm border border-coffee-medium/20 rounded-xl dark:bg-coffee-deep focus:outline-none focus:border-coffee-dark"
                  />
                  <Mail className="absolute left-3.5 top-3 h-4 w-4 text-text-primary/40" />
                </div>
              </div>

              {/* Phone (Register only) */}
              {!isLogin && !forgotPassword && (
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-text-primary/60">Phone Number</label>
                  <div className="relative">
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="e.g. +1 555-0199"
                      className="w-full pl-10 pr-4 py-2 text-sm border border-coffee-medium/20 rounded-xl dark:bg-coffee-deep focus:outline-none focus:border-coffee-dark"
                    />
                    <Phone className="absolute left-3.5 top-3 h-4 w-4 text-text-primary/40" />
                  </div>
                </div>
              )}

              {/* Password */}
              {!forgotPassword && (
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-text-primary/60">Password</label>
                  <div className="relative">
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter password"
                      className="w-full pl-10 pr-4 py-2 text-sm border border-coffee-medium/20 rounded-xl dark:bg-coffee-deep focus:outline-none focus:border-coffee-dark"
                    />
                    <Lock className="absolute left-3.5 top-3 h-4 w-4 text-text-primary/40" />
                  </div>

                  {/* Password Strength bar */}
                  {!isLogin && password && (
                    <div className="space-y-1 pt-1.5">
                      <div className="h-1.5 w-full bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                        <div 
                          className={`h-full ${getStrengthText().color} transition-all`} 
                          style={{ width: `${(pwdStrength / 5) * 100}%` }}
                        />
                      </div>
                      <span className="text-[10px] font-semibold text-text-primary/60">Strength: {getStrengthText().label}</span>
                    </div>
                  )}
                </div>
              )}

              {/* Referral Code (Register only) */}
              {!isLogin && !forgotPassword && (
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-text-primary/60">Referral Code (Optional)</label>
                  <input
                    type="text"
                    value={referralCode}
                    onChange={(e) => setReferralCode(e.target.value)}
                    placeholder="Enter code to get 20 free points"
                    className="w-full px-4 py-2 text-sm border border-coffee-medium/20 rounded-xl dark:bg-coffee-deep focus:outline-none focus:border-coffee-dark"
                  />
                </div>
              )}
            </>
          )}

          {/* Error messages */}
          {error && (
            <div className="p-3 bg-red-50 dark:bg-red-950/20 border border-red-200 text-red-600 text-xs rounded-xl flex items-center space-x-2">
              <ShieldAlert className="h-4 w-4" />
              <span>{error}</span>
            </div>
          )}

          {/* Actions */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-coffee-dark hover:bg-coffee-accent text-white font-bold rounded-full transition-colors shadow-premium flex items-center justify-center space-x-2"
          >
            <span>{loading ? 'Sending...' : forgotPassword ? 'Send Reset Link' : otpStep ? 'Verify & Create' : isLogin ? 'Login' : 'Submit'}</span>
          </button>
        </form>

        {/* Password toggle & register switcher */}
        {!forgotPassword && (
          <div className="flex justify-between items-center text-xs">
            <button
              onClick={() => setIsLogin(!isLogin)}
              className="text-coffee-dark dark:text-coffee-medium font-bold hover:underline"
            >
              {isLogin ? "Don't have an account? Sign up" : 'Already registered? Login'}
            </button>
            {isLogin && (
              <button
                onClick={() => setForgotPassword(true)}
                className="text-text-primary/60 hover:text-coffee-dark hover:underline"
              >
                Forgot Password?
              </button>
            )}
          </div>
        )}

        {forgotPassword && (
          <button
            onClick={() => setForgotPassword(false)}
            className="text-xs text-coffee-dark dark:text-coffee-medium font-bold hover:underline block text-center"
          >
            Back to Login
          </button>
        )}

        {/* Social Media Login (Google Login) */}
        {!forgotPassword && !otpStep && (
          <div className="space-y-4 pt-4 border-t border-coffee-medium/10">
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-white dark:bg-coffee-deep px-3 text-text-primary/50 dark:text-gray-400 font-semibold">Or continue with</span>
            </div>

            <button
              onClick={handleMockGoogleLogin}
              className="w-full py-2.5 border border-coffee-medium/20 rounded-full hover:bg-coffee-light/50 transition-colors flex items-center justify-center space-x-2 bg-white dark:bg-coffee-deep"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24">
                <path
                  fill="#EA4335"
                  d="M12.24 10.285V14.4h6.887c-.648 2.41-2.519 4.2-5.136 4.2A5.76 5.76 0 0 1 8.16 12.8a5.76 5.76 0 0 1 5.83-5.8 5.67 5.67 0 0 1 4.02 1.638l3.1-3.098A9.912 9.912 0 0 0 13.99 2 9.8 9.8 0 0 0 4 11.8a9.8 9.8 0 0 0 9.99 9.8 9.77 9.77 0 0 0 9.81-9.98c0-.62-.05-1.226-.16-1.805H12.24z"
                />
              </svg>
              <span className="text-xs font-semibold">Google Sign-In</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
