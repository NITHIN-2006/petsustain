import React from 'react';
import { Button } from './ui/button';
import { cn } from './ui/utils';
import { LucideIcon } from 'lucide-react';

interface LargeActionButtonProps {
  onClick?: () => void;
  disabled?: boolean;
  icon?: LucideIcon;
  children: React.ReactNode;
  variant?: 'default' | 'destructive' | 'outline' | 'secondary';
  className?: string;
  type?: 'button' | 'submit';
}

export function LargeActionButton({
  onClick,
  disabled = false,
  icon: Icon,
  children,
  variant = 'default',
  className,
  type = 'button'
}: LargeActionButtonProps) {
  return (
    <Button
      onClick={onClick}
      disabled={disabled}
      variant={variant}
      type={type}
      className={cn(
        'w-full h-[var(--touch-target)] min-h-[44px] gap-2',
        className
      )}
    >
      {Icon && <Icon className="h-5 w-5" />}
      {children}
    </Button>
  );
}
