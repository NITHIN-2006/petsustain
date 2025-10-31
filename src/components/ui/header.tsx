import React from 'react';
import { motion } from 'framer-motion';
import { Button } from './button';
import { PawPrint } from 'lucide-react';

interface HeaderProps {
  brandName: string;
  onLoginClick: () => void;
  onRegisterClick: () => void;
  onViewAnalytics?: () => void;
  className?: string;
}

export function Header({
  brandName,
  onLoginClick,
  onRegisterClick,
  onViewAnalytics,
  className = '',
}: HeaderProps) {
  return (
    <motion.header
      className={`border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50 ${className}`}
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.6 }}
      role="banner"
    >
      <div className="container mx-auto px-4 py-4 flex items-center justify-between">
        <motion.div
          className="flex items-center gap-2"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <PawPrint className="h-8 w-8 text-primary" aria-hidden="true" />
          <span className="text-2xl font-bold text-primary" role="heading" aria-level={1}>
            {brandName}
          </span>
        </motion.div>
        <motion.nav
          className="flex gap-3"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          role="navigation"
          aria-label="Main navigation"
        >
          {onViewAnalytics && (
            <Button variant="ghost" onClick={onViewAnalytics} aria-label="View analytics dashboard">
              Analytics
            </Button>
          )}
          <Button variant="ghost" onClick={onLoginClick} aria-label="Login to your account">
            Login
          </Button>
          <Button onClick={onRegisterClick} aria-label="Get started with PET SUSTAIN">
            Get Started
          </Button>
        </motion.nav>
      </div>
    </motion.header>
  );
}
