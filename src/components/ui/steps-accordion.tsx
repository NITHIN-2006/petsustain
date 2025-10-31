import React from 'react';
import { motion } from 'framer-motion';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from './accordion';
import { ChevronRight } from 'lucide-react';

interface Step {
  id: string;
  title: string;
  description: string;
  details?: string;
}

interface StepsAccordionProps {
  steps: Step[];
  className?: string;
}

export function StepsAccordion({
  steps,
  className = '',
}: StepsAccordionProps) {
  return (
    <div className={`w-full max-w-2xl mx-auto ${className}`}>
      <Accordion type="single" collapsible className="w-full">
        {steps.map((step, index) => (
          <motion.div
            key={step.id}
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
            viewport={{ once: false }}
          >
            <AccordionItem value={step.id} className="border rounded-lg mb-4">
              <AccordionTrigger className="px-6 py-4 hover:no-underline">
                <div className="flex items-center gap-4">
                  <div className="flex items-center justify-center w-8 h-8 bg-primary text-primary-foreground rounded-full text-sm font-semibold">
                    {index + 1}
                  </div>
                  <div className="text-left">
                    <h3 className="text-lg font-semibold">{step.title}</h3>
                    <p className="text-muted-foreground text-sm">{step.description}</p>
                  </div>
                </div>
              </AccordionTrigger>
              {step.details && (
                <AccordionContent className="px-6 pb-4">
                  <div className="pl-12">
                    <p className="text-muted-foreground">{step.details}</p>
                  </div>
                </AccordionContent>
              )}
            </AccordionItem>
          </motion.div>
        ))}
      </Accordion>
    </div>
  );
}
