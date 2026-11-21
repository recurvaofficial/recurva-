import React from 'react';
import { useReveal } from './useReveal';

interface RevealProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  distance?: number;
  duration?: number;
  delay?: number;
  className?: string;
}

export const Reveal: React.FC<RevealProps> = ({
  children,
  distance,
  duration,
  delay,
  className = '',
  ...props
}) => {
  const ref = useReveal<HTMLDivElement>({ distance, duration, delay });

  return (
    <div ref={ref} className={className} {...props}>
      {children}
    </div>
  );
};
