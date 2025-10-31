import React from 'react';
import { motion } from 'framer-motion';
import { PawPrint } from 'lucide-react';

interface FooterProps {
  brandName: string;
  tagline: string;
  className?: string;
}

export function Footer({
  brandName,
  tagline,
  className = '',
}: FooterProps) {
  return (
    <motion.footer
      className={`border-t bg-muted/30 py-8 ${className}`}
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      transition={{ duration: 0.8 }}
      viewport={{ once: false }}
      role="contentinfo"
    >
      <div className="container mx-auto px-4 text-center">
        <div className="flex items-center justify-center gap-2 mb-4">
          <PawPrint className="h-6 w-6 text-primary" aria-hidden="true" />
          <span className="text-xl font-bold text-primary">{brandName}</span>
        </div>
        <p className="text-muted-foreground mb-4">{tagline}</p>
        <p className="text-sm text-muted-foreground">
          &copy; {new Date().getFullYear()} {brandName}. All rights reserved.
        </p>
      </div>
    </motion.footer>
  );
}
