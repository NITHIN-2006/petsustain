import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { RadioGroup, RadioGroupItem } from './ui/radio-group';
import { PawPrint, ArrowLeft } from 'lucide-react';
import { supabase, UserRole } from '../utils/supabase/client';
import { toast } from 'sonner';
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from './ui/dialog';
import { LocationPicker } from './LocationPicker';

interface AuthPageProps {
  mode: 'login' | 'register';
  onBack: () => void;
  onSuccess: (userId: string, role: UserRole) => void;
}

export function AuthPage({ mode, onBack, onSuccess }: AuthPageProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<UserRole>('user');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (mode === 'register') {
        // Register new user
        const response = await fetch(
          `https://${(await import('../utils/supabase/info')).projectId}.supabase.co/functions/v1/make-server-dadc5e51/auth/signup`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${(await import('../utils/supabase/info')).publicAnonKey}`
            },
            body: JSON.stringify({ email, password, name, phone, role })
          }
        );

        const data = await response.json();
        
        if (!response.ok) {
          throw new Error(data.error || 'Registration failed');
        }

        toast.success('Account created! Please login.');
        // Switch to login mode
        window.location.reload();
      } else {
        // Login
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password
        });

        if (error) throw error;

        if (data.user) {
          // Get user role from metadata
          const userRole = (data.user.user_metadata?.role || 'user') as UserRole;
          toast.success('Welcome back!');
          onSuccess(data.user.id, userRole);
        }
      }
    } catch (error: any) {
      console.error('Auth error:', error);
      toast.error(error.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <Button variant="ghost" onClick={onBack} className="mb-4">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Home
        </Button>

        <Card>
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center">
                <PawPrint className="h-6 w-6 text-white" />
              </div>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>{mode === 'login' ? 'Welcome Back' : 'Create Account'}</CardTitle>
                <CardDescription>
                  {mode === 'login'
                    ? 'Login to PET SUSTAIN'
                    : 'Join PET SUSTAIN and start making a difference'}
                </CardDescription>
              </div>

              {mode === 'login' && (
                <div>
                  <Dialog>
                    <DialogTrigger asChild>
                      <button className="text-sm text-primary underline">Correct Location</button>
                    </DialogTrigger>

                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Correct your location</DialogTitle>
                      </DialogHeader>
                      <LocationPicker onLocationSelect={(loc) => console.log('Location selected', loc)} />
                      <DialogFooter>
                        <DialogClose className="btn">Done</DialogClose>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </div>
              )}
            </div>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'register' && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="name">Full Name</Label>
                    <Input
                      id="name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="John Doe"
                      required
                      className="h-11"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input
                      id="phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+1234567890"
                      className="h-11"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>I am a</Label>
                    <RadioGroup value={role} onValueChange={(v: UserRole) => setRole(v)}>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="user" id="user" />
                        <Label htmlFor="user" className="font-normal">
                          Donor - I want to donate food
                        </Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="rider" id="rider" />
                        <Label htmlFor="rider" className="font-normal">
                          Rider - I want to collect and deliver food
                        </Label>
                      </div>
                    </RadioGroup>
                  </div>
                </>
              )}

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                  className="h-11"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  minLength={6}
                  className="h-11"
                />
              </div>

              <Button type="submit" className="w-full h-11" disabled={loading}>
                {loading ? 'Please wait...' : mode === 'login' ? 'Login' : 'Create Account'}
              </Button>

              <div className="text-center text-sm">
                {mode === 'login' ? (
                  <p className="text-muted-foreground">
                    Don't have an account?{' '}
                    <button
                      type="button"
                      onClick={() => window.location.reload()}
                      className="text-primary hover:underline"
                    >
                      Sign up
                    </button>
                  </p>
                ) : (
                  <p className="text-muted-foreground">
                    Already have an account?{' '}
                    <button
                      type="button"
                      onClick={() => window.location.reload()}
                      className="text-primary hover:underline"
                    >
                      Login
                    </button>
                  </p>
                )}
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
