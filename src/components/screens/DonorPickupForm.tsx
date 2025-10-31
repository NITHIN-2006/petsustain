import React, { useState } from 'react';
import { FormField } from '../FormField';
import { PhotoUploader } from '../PhotoUploader';
import { TimeWindowPicker } from '../TimeWindowPicker';
import { LargeActionButton } from '../LargeActionButton';
import { LocationPicker } from '../LocationPicker';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Send } from 'lucide-react';

interface DonorPickupFormProps {
  onSubmit?: (data: any) => void;
}

export function DonorPickupForm({ onSubmit }: DonorPickupFormProps) {
  const [location, setLocation] = useState('');
  const [coordinates, setCoordinates] = useState<{ lat: number; lng: number } | null>(null);
  const [weight, setWeight] = useState('');
  const [foodType, setFoodType] = useState('');
  const [startTime, setStartTime] = useState('10:30');
  const [endTime, setEndTime] = useState('11:00');
  const [photos, setPhotos] = useState<any[]>([]);

  const handleLocationSelect = (locationData: { lat: number; lng: number; address: string }) => {
    setCoordinates({ lat: locationData.lat, lng: locationData.lng });
    setLocation(locationData.address);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!coordinates) {
      alert('Please select a location on the map');
      return;
    }
    
    const data = {
      location,
      lat: coordinates.lat,
      lng: coordinates.lng,
      weight: parseFloat(weight),
      foodType,
      timeWindow: `${startTime}–${endTime}`,
      photos: photos.map(p => p.url)
    };
    onSubmit?.(data);
  };

  return (
    <div className="w-full max-w-2xl mx-auto p-4">
      <Card>
        <CardHeader>
          <CardTitle>Request Pickup</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block mb-2">Pickup Location *</label>
              <LocationPicker onLocationSelect={handleLocationSelect} />
            </div>
            
            <FormField
              label="Food Weight (kg)"
              value={weight}
              onChange={setWeight}
              type="number"
              placeholder="e.g., 12"
              required
            />
            
            <FormField
              label="Food Type"
              value={foodType}
              onChange={setFoodType}
              placeholder="e.g., veg curry"
              required
            />
            
            <TimeWindowPicker
              startTime={startTime}
              endTime={endTime}
              onStartTimeChange={setStartTime}
              onEndTimeChange={setEndTime}
            />
            
            <div>
              <label className="block mb-2">Photos</label>
              <PhotoUploader photos={photos} onChange={setPhotos} />
            </div>
            
            <LargeActionButton icon={Send} type="submit">
              Submit Pickup Request
            </LargeActionButton>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}