import React from 'react';
import { Label } from './ui/label';
import { Input } from './ui/input';
import { cn } from './ui/utils';

interface TimeWindowPickerProps {
  startTime: string;
  endTime: string;
  onStartTimeChange: (time: string) => void;
  onEndTimeChange: (time: string) => void;
  label?: string;
  className?: string;
}

export function TimeWindowPicker({
  startTime,
  endTime,
  onStartTimeChange,
  onEndTimeChange,
  label = 'Pickup Time Window',
  className
}: TimeWindowPickerProps) {
  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <Label>{label}</Label>
      <div className="flex items-center gap-3">
        <Input
          type="time"
          value={startTime}
          onChange={(e) => onStartTimeChange(e.target.value)}
          className="h-[var(--touch-target)] min-h-[44px]"
        />
        <span className="text-muted-foreground">to</span>
        <Input
          type="time"
          value={endTime}
          onChange={(e) => onEndTimeChange(e.target.value)}
          className="h-[var(--touch-target)] min-h-[44px]"
        />
      </div>
    </div>
  );
}
