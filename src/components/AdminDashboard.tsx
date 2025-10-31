import React, { useState } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Shield, Users, Bike, Building2, LogOut, Plus, CheckCircle, XCircle, BarChart3 } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { StatusPill } from './StatusPill';
import { AnalyticsDashboard } from './AnalyticsDashboard';

interface AdminDashboardProps {
  onLogout: () => void;
}

interface NGO {
  id: string;
  name: string;
  email: string;
  phone: string;
  verified: boolean;
}

interface Rider {
  id: string;
  name: string;
  email: string;
  phone: string;
  verified: boolean;
  activeDeliveries: number;
}

interface TestResult {
  id: string;
  pickupId: string;
  temperature: number;
  ph: number;
  result: 'pass' | 'fail' | 'inconclusive';
  status: 'pending' | 'approved' | 'rejected';
}

export function AdminDashboard({ onLogout }: AdminDashboardProps) {
  const [addNGOOpen, setAddNGOOpen] = useState(false);
  const [addRiderOpen, setAddRiderOpen] = useState(false);
  
  const [ngos, setNgos] = useState<NGO[]>([
    { id: '1', name: 'Paws Shelter', email: 'paws@example.com', phone: '+1234567890', verified: true },
    { id: '2', name: 'Hope Animal Care', email: 'hope@example.com', phone: '+1234567891', verified: false }
  ]);

  const [riders, setRiders] = useState<Rider[]>([
    { id: '1', name: 'Sai Kumar', email: 'sai@example.com', phone: '+1234567892', verified: true, activeDeliveries: 3 },
    { id: '2', name: 'Priya Sharma', email: 'priya@example.com', phone: '+1234567893', verified: true, activeDeliveries: 2 }
  ]);

  const [testResults, setTestResults] = useState<TestResult[]>([
    { id: '1', pickupId: '123', temperature: 45.2, ph: 6.5, result: 'pass', status: 'approved' },
    { id: '2', pickupId: '124', temperature: 68.0, ph: 7.0, result: 'fail', status: 'approved' },
    { id: '3', pickupId: '125', temperature: 55.0, ph: 6.8, result: 'inconclusive', status: 'pending' }
  ]);

  const verifyNGO = (id: string) => {
    setNgos(ngos.map(ngo => ngo.id === id ? { ...ngo, verified: true } : ngo));
  };

  const verifyRider = (id: string) => {
    setRiders(riders.map(rider => rider.id === id ? { ...rider, verified: true } : rider));
  };

  const approveTest = (id: string) => {
    setTestResults(testResults.map(test => test.id === id ? { ...test, status: 'approved' } : test));
  };

  const rejectTest = (id: string) => {
    setTestResults(testResults.map(test => test.id === id ? { ...test, status: 'rejected' } : test));
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-white sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="h-6 w-6 text-primary" />
            <span className="text-xl">PET SUSTAIN - Admin Panel</span>
          </div>
          <Button variant="ghost" onClick={onLogout}>
            <LogOut className="h-4 w-4 mr-2" />
            Logout
          </Button>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <Tabs defaultValue="analytics" className="w-full">
          <TabsList className="grid w-full grid-cols-4 max-w-2xl">
            <TabsTrigger value="analytics">
              <BarChart3 className="h-4 w-4 mr-2" />
              Analytics
            </TabsTrigger>
            <TabsTrigger value="ngos">
              <Building2 className="h-4 w-4 mr-2" />
              NGOs
            </TabsTrigger>
            <TabsTrigger value="riders">
              <Bike className="h-4 w-4 mr-2" />
              Riders
            </TabsTrigger>
            <TabsTrigger value="tests">
              <CheckCircle className="h-4 w-4 mr-2" />
              Test Results
            </TabsTrigger>
          </TabsList>

          {/* Analytics Tab */}
          <TabsContent value="analytics" className="mt-6">
            <AnalyticsDashboard />
          </TabsContent>

          {/* NGOs Tab */}
          <TabsContent value="ngos" className="space-y-4 mt-6">
            <div className="flex justify-between items-center">
              <h2>Manage NGOs & Shelters</h2>
              <Button onClick={() => setAddNGOOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Add NGO
              </Button>
            </div>

            <div className="grid gap-4">
              {ngos.map(ngo => (
                <Card key={ngo.id}>
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="mb-2">{ngo.name}</h3>
                        <div className="space-y-1 text-sm text-muted-foreground">
                          <p>Email: {ngo.email}</p>
                          <p>Phone: {ngo.phone}</p>
                        </div>
                      </div>
                      <div className="flex gap-2 items-center">
                        {ngo.verified ? (
                          <StatusPill status="test-pass" />
                        ) : (
                          <Button onClick={() => verifyNGO(ngo.id)} size="sm">
                            <CheckCircle className="h-4 w-4 mr-2" />
                            Verify
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Riders Tab */}
          <TabsContent value="riders" className="space-y-4 mt-6">
            <div className="flex justify-between items-center">
              <h2>Manage Riders</h2>
              <Button onClick={() => setAddRiderOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Add Rider
              </Button>
            </div>

            <div className="grid gap-4">
              {riders.map(rider => (
                <Card key={rider.id}>
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="mb-2">{rider.name}</h3>
                        <div className="space-y-1 text-sm text-muted-foreground">
                          <p>Email: {rider.email}</p>
                          <p>Phone: {rider.phone}</p>
                          <p>Active Deliveries: {rider.activeDeliveries}</p>
                        </div>
                      </div>
                      <div className="flex gap-2 items-center">
                        {rider.verified ? (
                          <StatusPill status="test-pass" />
                        ) : (
                          <Button onClick={() => verifyRider(rider.id)} size="sm">
                            <CheckCircle className="h-4 w-4 mr-2" />
                            Verify
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Test Results Tab */}
          <TabsContent value="tests" className="space-y-4 mt-6">
            <h2>Verify Test Results</h2>

            <div className="grid gap-4">
              {testResults.map(test => (
                <Card key={test.id}>
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="mb-1">Pickup #{test.pickupId}</h3>
                        <div className="grid grid-cols-2 gap-2 text-sm text-muted-foreground">
                          <p>Temperature: {test.temperature}°C</p>
                          <p>pH: {test.ph}</p>
                          <p>Result: {test.result}</p>
                        </div>
                      </div>
                      <div>
                        {test.status === 'pending' ? (
                          <StatusPill status="inconclusive" />
                        ) : test.status === 'approved' ? (
                          <StatusPill status="test-pass" />
                        ) : (
                          <StatusPill status="test-fail" />
                        )}
                      </div>
                    </div>

                    {test.status === 'pending' && (
                      <div className="flex gap-2">
                        <Button onClick={() => approveTest(test.id)} size="sm" className="flex-1">
                          <CheckCircle className="h-4 w-4 mr-2" />
                          Approve
                        </Button>
                        <Button onClick={() => rejectTest(test.id)} size="sm" variant="destructive" className="flex-1">
                          <XCircle className="h-4 w-4 mr-2" />
                          Reject
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* Add NGO Dialog */}
      <Dialog open={addNGOOpen} onOpenChange={setAddNGOOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New NGO</DialogTitle>
            <DialogDescription>Register a new NGO or shelter to the system</DialogDescription>
          </DialogHeader>
          <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); setAddNGOOpen(false); }}>
            <div>
              <Label htmlFor="ngo-name">NGO Name</Label>
              <Input id="ngo-name" placeholder="Paws Shelter" required className="h-11" />
            </div>
            <div>
              <Label htmlFor="ngo-email">Email</Label>
              <Input id="ngo-email" type="email" placeholder="contact@ngo.com" required className="h-11" />
            </div>
            <div>
              <Label htmlFor="ngo-phone">Phone</Label>
              <Input id="ngo-phone" type="tel" placeholder="+1234567890" required className="h-11" />
            </div>
            <Button type="submit" className="w-full h-11">Add NGO</Button>
          </form>
        </DialogContent>
      </Dialog>

      {/* Add Rider Dialog */}
      <Dialog open={addRiderOpen} onOpenChange={setAddRiderOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Rider</DialogTitle>
            <DialogDescription>Register a new rider to the system</DialogDescription>
          </DialogHeader>
          <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); setAddRiderOpen(false); }}>
            <div>
              <Label htmlFor="rider-name">Rider Name</Label>
              <Input id="rider-name" placeholder="John Doe" required className="h-11" />
            </div>
            <div>
              <Label htmlFor="rider-email">Email</Label>
              <Input id="rider-email" type="email" placeholder="rider@example.com" required className="h-11" />
            </div>
            <div>
              <Label htmlFor="rider-phone">Phone</Label>
              <Input id="rider-phone" type="tel" placeholder="+1234567890" required className="h-11" />
            </div>
            <Button type="submit" className="w-full h-11">Add Rider</Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
