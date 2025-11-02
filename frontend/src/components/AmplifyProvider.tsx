'use client';

import { ReactNode, useEffect } from 'react';
import { Amplify } from 'aws-amplify';

interface AmplifyProviderProps {
  children: ReactNode;
}

const amplifyConfig = {
  Auth: {
    Cognito: {
      userPoolId: process.env.NEXT_PUBLIC_USER_POOL_ID || '',
      userPoolClientId: process.env.NEXT_PUBLIC_USER_POOL_CLIENT_ID || '',
      signUpVerificationMethod: 'code' as const,
      loginWith: {
        email: true,
      },
    },
  },
};

export default function AmplifyProvider({ children }: AmplifyProviderProps) {
  useEffect(() => {
    Amplify.configure(amplifyConfig, { ssr: true });
  }, []);

  return <>{children}</>;
}
