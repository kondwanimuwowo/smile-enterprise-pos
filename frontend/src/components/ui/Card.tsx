import React from 'react';
import { cn } from './Button'; // Reusing cn utility
import { motion } from 'framer-motion';

const MotionDiv = motion.div as any;

interface CardProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onDrag' | 'onDragStart' | 'onDragEnd'> {
    variant?: 'default' | 'glass';
    animated?: boolean;
}

export const Card: React.FC<CardProps> = ({
    className,
    variant = 'default',
    animated = true,
    children,
    ...props
}) => {
    const isDefault = variant === 'default';

    return (
        <MotionDiv
            className={cn(
                'rounded-xl transition-all duration-200',
                isDefault && 'bg-white shadow-sm border border-gray-200 hover:shadow-md',
                variant === 'glass' && 'glass-card',
                className
            )}
            whileHover={animated && isDefault ? { y: -1.5 } : undefined}
            transition={{ type: 'spring', stiffness: 320, damping: 26, mass: 0.55 }}
            {...(props as any)}
        >
            {children}
        </MotionDiv>
    );
};

export const CardHeader: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ className, children, ...props }) => (
    <div className={cn('p-6 border-b border-gray-200', className)} {...props}>
        {children}
    </div>
);

export const CardContent: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ className, children, ...props }) => (
    <div className={cn('p-6', className)} {...props}>
        {children}
    </div>
);

export const CardFooter: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ className, children, ...props }) => (
    <div className={cn('p-6 border-t border-gray-200 bg-gray-50/50', className)} {...props}>
        {children}
    </div>
);
