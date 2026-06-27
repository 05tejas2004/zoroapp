import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './App';
import { AuthProvider } from './gateway/context/AuthContext';
import { AuthGate } from './gateway/AuthGate';
import { AppProvider } from './components/AppContext'; // Imports your original context provider
import './index.tsx'; 

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <AuthProvider>
      <AppProvider>
        <AuthGate>
          <App />
        </AuthGate>
      </AppProvider>
    </AuthProvider>
  </React.StrictMode>
);