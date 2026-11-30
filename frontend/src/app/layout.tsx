'use client';

import { Inter } from 'next/font/google';
import './globals.css';
import '@aws-amplify/ui-react/styles.css';
import './auth-theme.css';
import AmplifyProvider from '@/components/AmplifyProvider';
import { Authenticator } from '@aws-amplify/ui-react';
import { DemoProvider } from '@/contexts/DemoContext';

const inter = Inter({ subsets: ['latin'] });

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <DemoProvider>
          <AmplifyProvider>
            <Authenticator.Provider>
              {children}
            </Authenticator.Provider>
          </AmplifyProvider>
        </DemoProvider>
      </body>
    </html>
  );
}
