import React from 'react';
import { motion } from 'framer-motion';
import { Button } from './button';

interface CTASectionProps {
  title: string;
  subtitle: string;
  primaryButtonText: string;
  primaryButtonAction: () => void;
  secondaryButtonText?: string;
  secondaryButtonAction?: () => void;
  className?: string;
}

export function CTASection({
  title,
  subtitle,
  primaryButtonText,
  primaryButtonAction,
  secondaryButtonText,
  secondaryButtonAction,
  className = '',
}: CTASectionProps) {
  return (
    <motion.section
      className={`bg-primary/5 py-16 ${className}`}
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      transition={{ duration: 0.8 }}
      viewport={{ once: false }}
      role="region"
      aria-labelledby="cta-heading"
    >
      <div className="container mx-auto px-4 text-center">
        <motion.h2
          id="cta-heading"
          className="text-3xl md:text-4xl font-bold mb-4"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          viewport={{ once: false }}
        >
          {title}
        </motion.h2>
        <motion.p
          className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          viewport={{ once: false }}
        >
          {subtitle}
        </motion.p>
        <motion.div
          className="flex gap-4 justify-center flex-wrap"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6 }}
          viewport={{ once: false }}
          role="group"
          aria-label="Call to action buttons"
        >
          <Button
            size="lg"
            onClick={primaryButtonAction}
            aria-describedby="primary-cta-description"
          >
            {primaryButtonText}
          </Button>
          {secondaryButtonText && secondaryButtonAction && (
            <Button
              size="lg"
              variant="outline"
              onClick={secondaryButtonAction}
              aria-describedby="secondary-cta-description"
            >
              {secondaryButtonText}
            </Button>
          )}
        </motion.div>
        <div className="sr-only">
          <div id="primary-cta-description">Primary action to get started with PET SUSTAIN</div>
          {secondaryButtonText && <div id="secondary-cta-description">Secondary action for additional options</div>}
        </div>
      </div>
    </motion.section>
  );
}
