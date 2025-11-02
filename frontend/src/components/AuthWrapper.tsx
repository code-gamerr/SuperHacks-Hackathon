'use client';

import { Authenticator } from '@aws-amplify/ui-react';
import { ReactNode } from 'react';

interface AuthWrapperProps {
  children: ReactNode;
}

const authComponents = {
  Header() {
    return (
      <div className="auth-header">
        <div className="text-center mb-6">
          <div className="text-4xl mb-2">🚀</div>
          <h1 className="text-2xl font-bold text-white mb-2">ProfitPilot</h1>
          <p className="text-slate-400 text-sm">AI-Powered Business Intelligence Platform</p>
        </div>
      </div>
    );
  },
  
  Footer() {
    return (
      <div className="auth-footer text-center mt-6 pt-6 border-t border-white/10">
        <p className="text-slate-400 text-xs">
          © 2024 ProfitPilot. Secure authentication powered by AWS Cognito.
        </p>
        <div className="flex justify-center gap-4 mt-3 text-xs text-slate-500">
          <a href="#" className="hover:text-slate-300 transition-colors">Privacy Policy</a>
          <a href="#" className="hover:text-slate-300 transition-colors">Terms of Service</a>
          <a href="#" className="hover:text-slate-300 transition-colors">Support</a>
        </div>
      </div>
    );
  },

  SignIn: {
    Header() {
      return (
        <div className="text-center mb-6">
          <h2 className="text-xl font-bold text-white mb-2">Welcome Back</h2>
          <p className="text-slate-400 text-sm">Sign in to access your MSP analytics dashboard</p>
        </div>
      );
    },
    Footer() {
      return (
        <div className="text-center mt-4 text-sm">
          <p className="text-slate-400">
            New to ProfitPilot?{' '}
            <button className="text-blue-400 hover:text-blue-300 transition-colors">
              Start your free trial
            </button>
          </p>
        </div>
      );
    }
  },

  SignUp: {
    Header() {
      return (
        <div className="text-center mb-6">
          <h2 className="text-xl font-bold text-white mb-2">Get Started</h2>
          <p className="text-slate-400 text-sm">Create your account to unlock AI-powered insights</p>
        </div>
      );
    },
    Footer() {
      return (
        <div className="text-center mt-4 text-sm">
          <p className="text-slate-400">
            Already have an account?{' '}
            <button className="text-blue-400 hover:text-blue-300 transition-colors">
              Sign in here
            </button>
          </p>
        </div>
      );
    }
  },

  ConfirmSignUp: {
    Header() {
      return (
        <div className="text-center mb-6">
          <h2 className="text-xl font-bold text-white mb-2">Confirm Your Email</h2>
          <p className="text-slate-400 text-sm">We've sent a verification code to your email address</p>
        </div>
      );
    }
  },

  ForgotPassword: {
    Header() {
      return (
        <div className="text-center mb-6">
          <h2 className="text-xl font-bold text-white mb-2">Reset Password</h2>
          <p className="text-slate-400 text-sm">Enter your email to receive a password reset link</p>
        </div>
      );
    }
  },

  ConfirmResetPassword: {
    Header() {
      return (
        <div className="text-center mb-6">
          <h2 className="text-xl font-bold text-white mb-2">Create New Password</h2>
          <p className="text-slate-400 text-sm">Enter the code from your email and your new password</p>
        </div>
      );
    }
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
      placeholder: 'Enter your email address',
      label: 'Email Address',
      order: 1
    },
    password: {
      placeholder: 'Create a strong password',
      label: 'Password',
      order: 2
    },
    confirm_password: {
      placeholder: 'Confirm your password',
      label: 'Confirm Password',
      order: 3
    },
    given_name: {
      placeholder: 'Enter your first name',
      label: 'First Name',
      order: 4
    },
    family_name: {
      placeholder: 'Enter your last name',
      label: 'Last Name',
      order: 5
    },
    'custom:company_name': {
      placeholder: 'Enter your company name',
      label: 'Company Name',
      order: 6
    }
  },
  forgotPassword: {
    username: {
      placeholder: 'Enter your email address',
      label: 'Email Address'
    }
  },
  confirmResetPassword: {
    confirmation_code: {
      placeholder: 'Enter verification code',
      label: 'Verification Code'
    },
    password: {
      placeholder: 'Enter your new password',
      label: 'New Password'
    }
  }
};

export default function AuthWrapper({ children }: AuthWrapperProps) {
  return (
    <Authenticator
      components={authComponents}
      formFields={formFields}
      variation="modal"
      socialProviders={['google', 'amazon']}
      signUpAttributes={['email', 'given_name', 'family_name']}
    >
      {children}
    </Authenticator>
  );
}