import { Toaster } from 'react-hot-toast';
import { AuthProvider } from '../lib/auth';
import '../styles/globals.css';

export default function App({ Component, pageProps }) {
  return (
    <AuthProvider>
      <Component {...pageProps} />
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#1a1e27',
            color: '#e8eaf0',
            border: '1px solid #252a36',
            borderRadius: '10px',
            fontSize: '14px',
          },
          success: { iconTheme: { primary: '#22c55e', secondary: '#1a1e27' } },
          error: { iconTheme: { primary: '#ef4444', secondary: '#1a1e27' } },
        }}
      />
    </AuthProvider>
  );
}
