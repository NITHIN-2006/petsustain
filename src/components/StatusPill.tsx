import React from 'react';
import { cn } from './ui/utils';

export type StatusType = 
  | 'delivered' 
  | 'collected' 
  | 'assigned' 
  | 'test-pass' 
  | 'test-fail' 
  | 'inconclusive'
  | 'requested'
  | 'allocated'
  | 'accepted'
  | 'declined';

interface StatusPillProps {
  status: StatusType;
  className?: string;
}

const statusConfig: Record<StatusType, { label: string; className: string }> = {
  'delivered': { label: 'Delivered', className: 'bg-[var(--status-pass-bg)] text-[var(--status-pass)]' },
  'collected': { label: 'Collected', className: 'bg-[var(--status-info-bg)] text-[var(--status-info)]' },
  'assigned': { label: 'Assigned', className: 'bg-[var(--status-info-bg)] text-[var(--status-info)]' },
  'test-pass': { label: 'Test Pass', className: 'bg-[var(--status-pass-bg)] text-[var(--status-pass)]' },
  'test-fail': { label: 'Test Fail', className: 'bg-[var(--status-fail-bg)] text-[var(--status-fail)]' },
  'inconclusive': { label: 'Inconclusive', className: 'bg-[var(--status-warning-bg)] text-[var(--status-warning)]' },
  'requested': { label: 'Requested', className: 'bg-[var(--status-neutral-bg)] text-[var(--status-neutral)]' },
  'allocated': { label: 'Allocated', className: 'bg-[var(--status-pass-bg)] text-[var(--status-pass)]' },
  'accepted': { label: 'Accepted', className: 'bg-[var(--status-pass-bg)] text-[var(--status-pass)]' },
  'declined': { label: 'Declined', className: 'bg-[var(--status-fail-bg)] text-[var(--status-fail)]' },
};

export function StatusPill({ status, className }: StatusPillProps) {
  const config = statusConfig[status];
  
  return (
    <span className={cn(
      'inline-flex items-center px-3 py-1 rounded-full',
      config.className,
      className
    )}>
      {config.label}
    </span>
  );
}
