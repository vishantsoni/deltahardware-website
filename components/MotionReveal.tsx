'use client';

import React from 'react';
import { motion } from 'motion/react';

export const PRECISION_EASE = [0.16, 1, 0.3, 1] as const;

interface MotionRevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  duration?: number;
}

export function MotionReveal({
  children,
  className,
  delay = 0,
  y = 20,
  duration = 0.55,
}: MotionRevealProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration, delay, ease: PRECISION_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface MotionStaggerProps {
  children: React.ReactNode;
  className?: string;
  staggerDelay?: number;
}

export function MotionStagger({
  children,
  className,
  staggerDelay = 0.07,
}: MotionStaggerProps) {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 'some' }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: staggerDelay,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface MotionItemProps {
  children: React.ReactNode;
  className?: string;
  y?: number;
}

export function MotionItem({ children, className, y = 18 }: MotionItemProps) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y },
        visible: {
          opacity: 1,
          y: 0,
          transition: {
            duration: 0.5,
            ease: PRECISION_EASE,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
