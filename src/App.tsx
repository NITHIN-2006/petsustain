import React, { useState, useEffect } from 'react';
import { Toaster } from './components/ui/sonner';
import { LandingPage } from './components/LandingPage';
import { AuthPage } from './components/AuthPage';
import { UserDashboard } from './components/UserDashboard';
import { RiderDashboard } from './components/RiderDashboard';
import { AdminDashboard } from './components/AdminDashboard';
import { AnalyticsDashboard } from './components/AnalyticsDashboard';
import { Button } from './components/ui/button';
import { ArrowLeft, PawPrint } from 'lucide-react';
import { supabase, UserRole } from './utils/supabase/client';

type AppState = 'landing' | 'login' | 'register' | 'dashboard' | 'analytics';

interface UserSession {
  id: string;
  email: string;
  role: UserRole;
  name: string;
}

export default function App() {
  const [appState, setAppState] = useState<AppState>('landing');
  const [userSession, setUserSession] = useState<UserSession | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for existing session
    checkSession();
  }, []);

  const checkSession = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (session?.user) {
        setUserSession({
          id: session.user.id,
          email: session.user.email || '',
          role: (session.user.user_metadata?.role || 'user') as UserRole,
          name: session.user.user_metadata?.name || 'User'
        });
        setAppState('dashboard');
      }
    } catch (error) {
      console.error('Session check error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLoginSuccess = (userId: string, role: UserRole) => {
    checkSession(); // Refresh session
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUserSession(null);
    setAppState('landing');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading PET SUSTAIN...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      {appState === 'landing' && (
        <LandingPage
          onLoginClick={() => setAppState('login')}
          onRegisterClick={() => setAppState('register')}
          onViewAnalytics={() => setAppState('analytics')}
        />
      )}

      {appState === 'analytics' && (
        <div className="min-h-screen bg-background">
          <header className="border-b bg-white sticky top-0 z-50">
            <div className="container mx-auto px-4 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <PawPrint className="h-8 w-8 text-primary" />
                <span className="text-2xl">PET SUSTAIN Analytics</span>
              </div>
              <div className="flex gap-3">
                <Button variant="ghost" onClick={() => setAppState('landing')}>
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back
                </Button>
                <Button variant="ghost" onClick={() => setAppState('login')}>
                  Login
                </Button>
                <Button onClick={() => setAppState('register')}>
                  Get Started
                </Button>
              </div>
            </div>
          </header>
          <div className="container mx-auto px-4 py-8">
            <AnalyticsDashboard />
          </div>
        </div>
      )}

      {appState === 'login' && (
        <AuthPage
          mode="login"
          onBack={() => setAppState('landing')}
          onSuccess={handleLoginSuccess}
        />
      )}

      {appState === 'register' && (
        <AuthPage
          mode="register"
          onBack={() => setAppState('landing')}
          onSuccess={handleLoginSuccess}
        />
      )}

      {appState === 'dashboard' && userSession && (
        <>
          {userSession.role === 'user' && (
            <UserDashboard
              userName={userSession.name}
              onLogout={handleLogout}
            />
          )}

          {userSession.role === 'rider' && (
            <RiderDashboard
              userName={userSession.name}
              onLogout={handleLogout}
            />
          )}

          {userSession.role === 'admin' && (
            <AdminDashboard
              onLogout={handleLogout}
            />
          )}
        </>
      )}

      <Toaster />
    </>
  );
}
