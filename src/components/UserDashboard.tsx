import React, { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Package, MapPin, FileText, Plus, LogOut, BarChart3, Loader2 } from 'lucide-react';
import { DonorPickupForm } from './screens/DonorPickupForm';
import { SimpleMap } from './SimpleMap';
import { StatusPill } from './StatusPill';
import { AnalyticsDashboard } from './AnalyticsDashboard';
import { pickupAPI } from '../utils/api';
import { toast } from 'sonner';

interface UserDashboardProps {
  userName: string;
  onLogout: () => void;
}

interface Pickup {
  id: string;
  location: string;
  weight: number;
  foodType: string;
  status: 'requested' | 'assigned' | 'collected' | 'delivered';
  createdAt: string;
  lat: number;
  lng: number;
  testResults?: {
    isSafe: boolean;
  };
}

export function UserDashboard({ userName, onLogout }: UserDashboardProps) {
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [pickups, setPickups] = useState<Pickup[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPickups();
  }, []);

  const loadPickups = async () => {
    try {
      setLoading(true);
      const response = await pickupAPI.getMyPickups();
      setPickups(response.pickups);
    } catch (error: any) {
      console.error('Error loading pickups:', error);
      toast.error('Failed to load pickups: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePickup = async (data: any) => {
    try {
      await pickupAPI.create(data);
      toast.success('Pickup request created successfully!');
      setShowCreateForm(false);
      loadPickups();
    } catch (error: any) {
      console.error('Error creating pickup:', error);
      toast.error('Failed to create pickup: ' + error.message);
    }
  };

  const mapMarkers = pickups.map(p => ({
    lat: p.lat,
    lng: p.lng,
    title: `${p.location} - ${p.status}`,
    type: 'pickup' as const
  }));

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-white sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Package className="h-6 w-6 text-primary" />
            <span className="text-xl">PET SUSTAIN</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-muted-foreground">Welcome, {userName}</span>
            <Button variant="ghost" onClick={onLogout}>
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {showCreateForm ? (
          <div>
            <Button variant="ghost" onClick={() => setShowCreateForm(false)} className="mb-4">
              ← Back to Dashboard
            </Button>
            <DonorPickupForm onSubmit={handleCreatePickup} />
          </div>
        ) : (
          <Tabs defaultValue="pickups" className="w-full">
            <TabsList className="grid w-full grid-cols-4 max-w-2xl">
              <TabsTrigger value="pickups">
                <Package className="h-4 w-4 mr-2" />
                Pickups
              </TabsTrigger>
              <TabsTrigger value="tracking">
                <MapPin className="h-4 w-4 mr-2" />
                Tracking
              </TabsTrigger>
              <TabsTrigger value="receipts">
                <FileText className="h-4 w-4 mr-2" />
                Receipts
              </TabsTrigger>
              <TabsTrigger value="analytics">
                <BarChart3 className="h-4 w-4 mr-2" />
                Analytics
              </TabsTrigger>
            </TabsList>

            <TabsContent value="pickups" className="space-y-4 mt-6">
              <div className="flex justify-between items-center">
                <h2>My Pickups</h2>
                <Button onClick={() => setShowCreateForm(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Pickup
                </Button>
              </div>

              {loading ? (
                <div className="flex justify-center items-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : (
                <div className="grid gap-4">
                  {pickups.length === 0 ? (
                    <Card>
                      <CardContent className="p-8 text-center">
                        <p className="text-muted-foreground">No pickups yet. Create your first pickup request!</p>
                      </CardContent>
                    </Card>
                  ) : (
                    pickups.map(pickup => (
                      <Card key={pickup.id}>
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between mb-3">
                            <div>
                              <h3 className="mb-1">Pickup #{pickup.id.slice(0, 8)}</h3>
                              <p className="text-muted-foreground flex items-center gap-2">
                                <MapPin className="h-4 w-4" />
                                {pickup.location}
                              </p>
                            </div>
                            <StatusPill status={pickup.status} />
                          </div>
                          <div className="grid grid-cols-3 gap-4 text-sm">
                            <div>
                              <span className="text-muted-foreground">Weight:</span>
                              <div>{pickup.weight} kg</div>
                            </div>
                            <div>
                              <span className="text-muted-foreground">Food:</span>
                              <div>{pickup.foodType}</div>
                            </div>
                            <div>
                              <span className="text-muted-foreground">Date:</span>
                              <div>{new Date(pickup.createdAt).toLocaleDateString()}</div>
                            </div>
                          </div>
                          {pickup.testResults && (
                            <div className="mt-3 pt-3 border-t">
                              <div className="text-sm">
                                <span className="font-medium">Test Result: </span>
                                {pickup.testResults.isSafe ? (
                                  <span className="text-green-600">Safe for pets ✓</span>
                                ) : (
                                  <span className="text-orange-600">Sent to power plant</span>
                                )}
                              </div>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    ))
                  )}
                </div>
              )}
            </TabsContent>

            <TabsContent value="tracking" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>Live Tracking</CardTitle>
                </CardHeader>
                <CardContent>
                  <SimpleMap markers={mapMarkers} className="h-[400px]" />
                  <div className="mt-4 space-y-2">
                    <p className="text-muted-foreground">Track your donations in real-time</p>
                    <div className="flex gap-4">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-red-500" />
                        <span className="text-sm">Pickup Location</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-blue-500" />
                        <span className="text-sm">Rider</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-green-500" />
                        <span className="text-sm">Shelter</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="receipts" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>Delivery Receipts</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {pickups.filter(p => p.status === 'delivered').map(pickup => (
                      <div key={pickup.id} className="p-4 border rounded-lg">
                        <div className="flex justify-between items-start">
                          <div>
                            <h4>Pickup #{pickup.id}</h4>
                            <p className="text-sm text-muted-foreground">{pickup.location}</p>
                            <p className="text-sm mt-1">{pickup.weight} kg {pickup.foodType}</p>
                          </div>
                          <Button variant="outline" size="sm">
                            Download Receipt
                          </Button>
                        </div>
                      </div>
                    ))}
                    {pickups.filter(p => p.status === 'delivered').length === 0 && (
                      <p className="text-center text-muted-foreground py-8">
                        No delivered pickups yet
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="analytics" className="mt-6">
              <AnalyticsDashboard />
            </TabsContent>
          </Tabs>
        )}
      </div>
    </div>
  );
}