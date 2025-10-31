import React, { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Navigation, Package, MapPin, LogOut, Phone, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { SimpleMap } from './SimpleMap';
import { StatusPill } from './StatusPill';
import { riderAPI, pickupAPI } from '../utils/api';
import { toast } from 'sonner@2.0.3';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from './ui/dialog';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';

interface RiderDashboardProps {
  userName: string;
  onLogout: () => void;
}

interface Assignment {
  id: string;
  location: string;
  address: string;
  weight: number;
  foodType: string;
  distance: string;
  lat: number;
  lng: number;
  donorPhone?: string;
  ph: number;
  temperature: number;
  cookingTime: string;
  isFeedable: boolean;
  status: string;
  assignedRiderId: string;
  userName: string;
}

export function RiderDashboard({ userName, onLogout }: RiderDashboardProps) {
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [riderLocation, setRiderLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [loading, setLoading] = useState(true);
  const [locationError, setLocationError] = useState<string>('');
  const [testDialogOpen, setTestDialogOpen] = useState(false);
  const [selectedPickup, setSelectedPickup] = useState<Assignment | null>(null);
  const [testData, setTestData] = useState({
    ph: '',
    temperature: '',
    cookingTime: '',
    notes: ''
  });

  useEffect(() => {
    enableLocationTracking();
  }, []);

  useEffect(() => {
    if (riderLocation) {
      loadNearbyPickups();
      // Refresh pickups every 30 seconds
      const interval = setInterval(loadNearbyPickups, 30000);
      return () => clearInterval(interval);
    }
  }, [riderLocation]);

  const enableLocationTracking = () => {
    if (!navigator.geolocation) {
      setLocationError('Geolocation is not supported by your browser');
      toast.error('Geolocation not supported');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        setRiderLocation({ lat, lng });
        
        try {
          await riderAPI.updateLocation(lat, lng);
          console.log('📍 Location updated:', lat, lng);
        } catch (error: any) {
          console.error('Error updating location:', error);
        }
      },
      (error) => {
        setLocationError(error.message);
        toast.error('Failed to get location: ' + error.message);
        setLoading(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 5000,
        maximumAge: 0,
      }
    );

    // Update location every 10 seconds
    navigator.geolocation.watchPosition(
      async (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        setRiderLocation({ lat, lng });
        
        try {
          await riderAPI.updateLocation(lat, lng);
        } catch (error: any) {
          console.error('Error updating location:', error);
        }
      },
      (error) => console.error('Location watch error:', error),
      {
        enableHighAccuracy: true,
        maximumAge: 10000,
      }
    );
  };

  const loadNearbyPickups = async () => {
    try {
      setLoading(true);
      const response = await riderAPI.getNearbyPickups();
      
      // Convert to Assignment format
      const formattedAssignments: Assignment[] = response.pickups.map((p: any) => ({
        id: p.id,
        location: p.location,
        address: p.location,
        weight: p.weight,
        foodType: p.foodType,
        distance: p.distance + ' km',
        lat: p.lat,
        lng: p.lng,
        donorPhone: null,
        ph: p.testResults?.ph || 0,
        temperature: p.testResults?.temperature || 0,
        cookingTime: p.testResults?.cookingTime || '',
        isFeedable: p.testResults?.isSafe || false,
        status: p.status,
        assignedRiderId: p.assignedRiderId,
        userName: p.userName
      }));

      setAssignments(formattedAssignments);
    } catch (error: any) {
      console.error('Error loading nearby pickups:', error);
      toast.error('Failed to load pickups: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAssignPickup = async (pickupId: string) => {
    try {
      await pickupAPI.assign(pickupId);
      toast.success('Pickup assigned to you!');
      loadNearbyPickups();
    } catch (error: any) {
      console.error('Error assigning pickup:', error);
      toast.error('Failed to assign pickup: ' + error.message);
    }
  };

  const handleOpenTestDialog = (assignment: Assignment) => {
    setSelectedPickup(assignment);
    setTestDialogOpen(true);
  };

  const handleSubmitTest = async () => {
    if (!selectedPickup) return;

    try {
      const result = await pickupAPI.submitTest(selectedPickup.id, {
        ph: parseFloat(testData.ph),
        temperature: parseFloat(testData.temperature),
        cookingTime: testData.cookingTime,
        notes: testData.notes
      });

      toast.success(
        result.isSafe 
          ? '✓ Food is safe! Delivering to pet shelter' 
          : 'Food failed test. Routing to power plant'
      );
      
      setTestDialogOpen(false);
      setTestData({ ph: '', temperature: '', cookingTime: '', notes: '' });
      loadNearbyPickups();
    } catch (error: any) {
      console.error('Error submitting test:', error);
      toast.error('Failed to submit test: ' + error.message);
    }
  };

  const handleMarkDelivered = async (pickupId: string) => {
    try {
      await pickupAPI.markDelivered(pickupId);
      toast.success('Pickup marked as delivered!');
      loadNearbyPickups();
    } catch (error: any) {
      console.error('Error marking delivered:', error);
      toast.error('Failed to mark as delivered: ' + error.message);
    }
  };

  const mapMarkers = riderLocation ? [
    {
      lat: riderLocation.lat,
      lng: riderLocation.lng,
      title: 'Your Location',
      type: 'rider' as const
    },
    ...assignments.map(a => ({
      lat: a.lat,
      lng: a.lng,
      title: a.location,
      type: 'pickup' as const
    }))
  ] : [];

  const openInMaps = (lat: number, lng: number) => {
    window.open(`https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`, '_blank');
  };

  if (locationError) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="p-6">
            <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <h2 className="text-center mb-2">Location Access Required</h2>
            <p className="text-center text-muted-foreground mb-4">
              Please enable location access to see nearby pickups.
            </p>
            <p className="text-sm text-red-600 text-center">{locationError}</p>
            <Button onClick={() => window.location.reload()} className="w-full mt-4">
              Try Again
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-white sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Navigation className="h-6 w-6 text-primary" />
            <span className="text-xl">PET SUSTAIN - Rider</span>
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

      <div className="container mx-auto px-4 py-8 space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <Package className="h-8 w-8 text-primary" />
                <div>
                  <div className="text-2xl font-bold">{assignments.length}</div>
                  <div className="text-sm text-muted-foreground">Available Pickups</div>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <MapPin className="h-8 w-8 text-primary" />
                <div>
                  <div className="text-2xl font-bold">
                    {assignments.reduce((sum, a) => sum + parseFloat(a.distance), 0).toFixed(1)} km
                  </div>
                  <div className="text-sm text-muted-foreground">Total Distance</div>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <Package className="h-8 w-8 text-primary" />
                <div>
                  <div className="text-2xl font-bold">
                    {assignments.reduce((sum, a) => sum + a.weight, 0)} kg
                  </div>
                  <div className="text-sm text-muted-foreground">Total Food</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Map */}
        {!loading && riderLocation && (
          <Card>
            <CardHeader>
              <CardTitle>Pickup Locations (within 50km)</CardTitle>
            </CardHeader>
            <CardContent>
              <SimpleMap markers={mapMarkers} center={riderLocation} className="h-[400px]" />
              <div className="mt-4 flex gap-4">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-500" />
                  <span className="text-sm">Pickup Location</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-blue-500" />
                  <span className="text-sm">Your Location</span>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Assignments List */}
        <div>
          <h2 className="mb-4">Nearby Pickups</h2>
          
          {loading ? (
            <div className="flex justify-center items-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : assignments.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <p className="text-muted-foreground">No pickups available within 50km radius</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {assignments.map((assignment, index) => (
                <Card key={assignment.id}>
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="w-6 h-6 rounded-full bg-primary text-white flex items-center justify-center text-sm">
                            {index + 1}
                          </span>
                          <h3>{assignment.location}</h3>
                        </div>
                        <p className="text-sm text-muted-foreground">Donor: {assignment.userName}</p>
                      </div>
                      <StatusPill status={assignment.status} />
                    </div>

                    <div className="grid grid-cols-3 gap-4 text-sm mb-4">
                      <div>
                        <span className="text-muted-foreground">Weight:</span>
                        <div>{assignment.weight} kg</div>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Food:</span>
                        <div>{assignment.foodType}</div>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Distance:</span>
                        <div>{assignment.distance}</div>
                      </div>
                    </div>

                    {assignment.status === 'tested' && (
                      <div className="bg-muted/50 rounded-lg p-3 mb-4">
                        <div className="text-sm font-medium mb-2">Food Safety Information</div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                          <div>
                            <span className="text-muted-foreground block">pH Level:</span>
                            <div className="font-medium">{assignment.ph}</div>
                          </div>
                          <div>
                            <span className="text-muted-foreground block">Temperature:</span>
                            <div className="font-medium">{assignment.temperature}°C</div>
                          </div>
                          <div>
                            <span className="text-muted-foreground block">Cooked:</span>
                            <div className="font-medium">{assignment.cookingTime}</div>
                          </div>
                          <div>
                            <span className="text-muted-foreground block">Status:</span>
                            <div className="flex items-center gap-1">
                              {assignment.isFeedable ? (
                                <StatusPill status="test-pass" />
                              ) : (
                                <StatusPill status="test-fail" />
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    <div className="flex gap-2 flex-wrap">
                      {assignment.status === 'requested' && (
                        <Button 
                          className="flex-1"
                          onClick={() => handleAssignPickup(assignment.id)}
                        >
                          Accept Pickup
                        </Button>
                      )}
                      
                      {assignment.status === 'assigned' && assignment.assignedRiderId && (
                        <>
                          <Button 
                            className="flex-1"
                            onClick={() => openInMaps(assignment.lat, assignment.lng)}
                          >
                            <Navigation className="h-4 w-4 mr-2" />
                            Navigate
                          </Button>
                          <Button 
                            variant="outline"
                            onClick={() => handleOpenTestDialog(assignment)}
                          >
                            Test Food
                          </Button>
                        </>
                      )}

                      {assignment.status === 'tested' && (
                        <Button 
                          className="flex-1"
                          onClick={() => handleMarkDelivered(assignment.id)}
                        >
                          <CheckCircle2 className="h-4 w-4 mr-2" />
                          Mark Delivered
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Test Dialog */}
      <Dialog open={testDialogOpen} onOpenChange={setTestDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Food Safety Test</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="ph">pH Level (5.0-7.5 is safe)</Label>
              <Input
                id="ph"
                type="number"
                step="0.1"
                value={testData.ph}
                onChange={(e) => setTestData({ ...testData, ph: e.target.value })}
                placeholder="e.g., 6.5"
              />
            </div>
            <div>
              <Label htmlFor="temp">Temperature (°C, &lt;60 is safe)</Label>
              <Input
                id="temp"
                type="number"
                step="0.1"
                value={testData.temperature}
                onChange={(e) => setTestData({ ...testData, temperature: e.target.value })}
                placeholder="e.g., 45.5"
              />
            </div>
            <div>
              <Label htmlFor="cooking">Cooking Time</Label>
              <Input
                id="cooking"
                value={testData.cookingTime}
                onChange={(e) => setTestData({ ...testData, cookingTime: e.target.value })}
                placeholder="e.g., 2 hours ago"
              />
            </div>
            <div>
              <Label htmlFor="notes">Notes (optional)</Label>
              <Textarea
                id="notes"
                value={testData.notes}
                onChange={(e) => setTestData({ ...testData, notes: e.target.value })}
                placeholder="Any additional observations..."
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setTestDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSubmitTest}>
              Submit Test Results
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}