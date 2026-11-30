'use client';

import { useState, useEffect } from 'react';
import { Authenticator } from '@aws-amplify/ui-react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';

export default function SignInPage() {
  const [mounted, setMounted] = useState(false);
  const router = useRouter();
  const hasAwsConfig = !!(
    process.env.NEXT_PUBLIC_USER_POOL_ID && 
    process.env.NEXT_PUBLIC_USER_POOL_CLIENT_ID
  );

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-400"></div>
      </div>
    );
  }

  // If AWS Cognito is not configured, show a message and redirect to demo
  if (!hasAwsConfig) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 relative overflow-hidden flex items-center justify-center p-4">
        <div className="absolute inset-0 overflow-hidden">
          <motion.div 
            animate={{ 
              x: [0, 100, 0],
              y: [0, -100, 0],
              scale: [1, 1.1, 1]
            }}
            transition={{ 
              duration: 20,
              repeat: Infinity,
              ease: "linear"
            }}
            className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl"
          />
        </div>
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative z-10 bg-slate-800/30 backdrop-blur-xl border border-white/10 rounded-2xl p-8 max-w-md w-full text-center"
        >
          <div className="text-6xl mb-4">🔒</div>
          <h1 className="text-2xl font-bold text-white mb-4">AWS Cognito Not Configured</h1>
          <p className="text-slate-300 mb-6">
            To use real authentication, configure your AWS Cognito credentials in environment variables.
          </p>
          <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-4 mb-6 text-left">
            <p className="text-sm text-slate-300 mb-2">Required variables:</p>
            <code className="text-xs text-blue-300 block">NEXT_PUBLIC_USER_POOL_ID</code>
            <code className="text-xs text-blue-300 block">NEXT_PUBLIC_USER_POOL_CLIENT_ID</code>
          </div>
          <button
            onClick={() => router.push('/demo')}
            className="w-full bg-gradient-to-r from-green-600 to-emerald-600 text-white px-6 py-3 rounded-lg font-medium hover:shadow-lg transition-all"
          >
            🎮 Continue to Demo Mode
          </button>
          <p className="text-xs text-slate-500 mt-4">
            Demo mode uses mock data and doesn&apos;t require any setup
          </p>
        </motion.div>
      </div>
    );
  }

  const authComponents = {
    Header() {
      return (
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-8"
        >
          <motion.div 
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
            className="text-6xl mb-4"
          >
            🚀
          </motion.div>
          <h1 className="text-3xl font-bold text-white mb-2">ProfitPilot</h1>
          <p className="text-slate-400">AI-Powered Business Intelligence Platform</p>
          
          {/* Feature highlights */}
          <div className="mt-6 grid grid-cols-3 gap-4 text-center">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="bg-slate-800/50 backdrop-blur-sm rounded-lg p-3 border border-white/10"
            >
              <div className="text-2xl mb-1">📊</div>
              <div className="text-xs text-slate-300">Smart Analytics</div>
            </motion.div>
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="bg-slate-800/50 backdrop-blur-sm rounded-lg p-3 border border-white/10"
            >
              <div className="text-2xl mb-1">🤖</div>
              <div className="text-xs text-slate-300">AI Insights</div>
            </motion.div>
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="bg-slate-800/50 backdrop-blur-sm rounded-lg p-3 border border-white/10"
            >
              <div className="text-2xl mb-1">💰</div>
              <div className="text-xs text-slate-300">Profit Optimization</div>
            </motion.div>
          </div>
        </motion.div>
      );
    },

    SignIn: {
      Header() {
        return (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="text-center mb-6"
          >
            <h2 className="text-2xl font-bold text-white mb-2">Welcome Back</h2>
            <p className="text-slate-400 text-sm">Sign in to access your MSP analytics dashboard</p>
          </motion.div>
        );
      },
      Footer() {
        return (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="text-center mt-6"
          >
            <p className="text-slate-400 text-sm mb-4">
              New to ProfitPilot?{' '}
              <button 
                onClick={() => router.push('/onboarding')}
                className="text-blue-400 hover:text-blue-300 transition-colors font-medium"
              >
                Start your free trial
              </button>
            </p>
            
            <div className="mb-4">
              <button 
                onClick={() => router.push('/demo')}
                className="bg-gradient-to-r from-green-600 to-emerald-600 text-white px-6 py-2 rounded-lg font-medium hover:shadow-lg transition-all flex items-center justify-center gap-2 mx-auto"
              >
                🎮 <span>Try Demo Mode</span>
                <span className="text-xs bg-white/20 px-2 py-0.5 rounded">No Login Required</span>
              </button>
            </div>
            
            {/* Trust indicators */}
            <div className="flex justify-center items-center gap-4 text-xs text-slate-500">
              <div className="flex items-center gap-1">
                <span className="text-green-400">🔒</span>
                <span>256-bit SSL</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="text-blue-400">☁️</span>
                <span>AWS Secured</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="text-purple-400">✨</span>
                <span>SOC 2 Compliant</span>
              </div>
            </div>
          </motion.div>
        );
      }
    },

    SignUp: {
      Header() {
        return (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="text-center mb-6"
          >
            <h2 className="text-2xl font-bold text-white mb-2">Join ProfitPilot</h2>
            <p className="text-slate-400 text-sm">Create your account to unlock AI-powered insights</p>
            
            {/* Benefits */}
            <div className="mt-4 text-left bg-gradient-to-r from-blue-500/10 to-purple-500/10 border border-blue-500/20 rounded-lg p-4">
              <h3 className="text-white font-semibold text-sm mb-2">✨ What you'll get:</h3>
              <ul className="text-xs text-slate-300 space-y-1">
                <li>• Real-time profit analytics & reporting</li>
                <li>• AI-powered business recommendations</li>
                <li>• Client profitability optimization</li>
                <li>• Automated budget & license management</li>
              </ul>
            </div>
          </motion.div>
        );
      },
      Footer() {
        return (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="text-center mt-6"
          >
            <p className="text-slate-400 text-sm">
              Already have an account?{' '}
              <button className="text-blue-400 hover:text-blue-300 transition-colors font-medium">
                Sign in here
              </button>
            </p>
            <p className="text-xs text-slate-500 mt-2">
              By signing up, you agree to our{' '}
              <a href="#" className="text-slate-400 hover:text-slate-300">Terms</a> and{' '}
              <a href="#" className="text-slate-400 hover:text-slate-300">Privacy Policy</a>
            </p>
          </motion.div>
        );
      }
    },

    Footer() {
      return (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7 }}
          className="text-center mt-8 pt-6 border-t border-white/10"
        >
          <p className="text-slate-400 text-xs mb-3">
            © 2024 ProfitPilot. Empowering MSPs with AI-driven insights.
          </p>
          
          {/* Footer links */}
          <div className="flex justify-center gap-6 text-xs">
            <a href="#" className="text-slate-500 hover:text-slate-300 transition-colors">Help Center</a>
            <a href="#" className="text-slate-500 hover:text-slate-300 transition-colors">Privacy Policy</a>
            <a href="#" className="text-slate-500 hover:text-slate-300 transition-colors">Terms of Service</a>
            <a href="#" className="text-slate-500 hover:text-slate-300 transition-colors">Contact Sales</a>
          </div>
          
          {/* Company info */}
          <div className="mt-4 text-xs text-slate-600">
            <p>Trusted by 500+ MSPs worldwide</p>
          </div>
        </motion.div>
      );
    }
  };

  const formFields = {
    signIn: {
      username: {
        placeholder: 'Enter your email address',
        label: 'Email Address'
      },
      password: {
        placeholder: 'Enter your password',
        label: 'Password'
      }
    },
    signUp: {
      email: {
        placeholder: 'Enter your business email',
        label: 'Business Email Address',
        order: 1
      },
      password: {
        placeholder: 'Create a strong password (8+ characters)',
        label: 'Password',
        order: 2
      },
      confirm_password: {
        placeholder: 'Confirm your password',
        label: 'Confirm Password',
        order: 3
      },
      given_name: {
        placeholder: 'First name',
        label: 'First Name',
        order: 4
      },
      family_name: {
        placeholder: 'Last name',
        label: 'Last Name',
        order: 5
      },
      'custom:company_name': {
        placeholder: 'Your MSP company name',
        label: 'Company Name',
        order: 6
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden">
        <motion.div 
          animate={{ 
            x: [0, 100, 0],
            y: [0, -100, 0],
            scale: [1, 1.1, 1]
          }}
          transition={{ 
            duration: 20,
            repeat: Infinity,
            ease: "linear"
          }}
          className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl"
        />
        <motion.div 
          animate={{ 
            x: [0, -100, 0],
            y: [0, 100, 0],
            scale: [1, 0.9, 1]
          }}
          transition={{ 
            duration: 25,
            repeat: Infinity,
            ease: "linear"
          }}
          className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/5 rounded-full blur-3xl"
        />
      </div>

      {/* Main content */}
      <div className="relative z-10">
        <Authenticator
          components={authComponents}
          formFields={formFields}
          socialProviders={['google']}
          signUpAttributes={['email', 'given_name', 'family_name']}
        >
          {({ signOut, user: _user }) => (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="min-h-screen flex items-center justify-center p-4"
            >
              <div className="bg-slate-800/30 backdrop-blur-xl border border-white/10 rounded-2xl p-8 max-w-md w-full">
                <h1 className="text-2xl font-bold text-white mb-4">Welcome to ProfitPilot!</h1>
                <p className="text-slate-300 mb-6">You're successfully signed in. Redirecting to your dashboard...</p>
                
                <div className="flex gap-4">
                  <button
                    onClick={() => router.push('/dashboard')}
                    className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-lg font-medium hover:shadow-lg transition-all"
                  >
                    Go to Dashboard
                  </button>
                  <button
                    onClick={signOut}
                    className="px-6 py-3 bg-slate-700/50 text-slate-300 rounded-lg border border-white/10 hover:bg-slate-600/50 transition-all"
                  >
                    Sign Out
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </Authenticator>
      </div>
    </div>
  );
}