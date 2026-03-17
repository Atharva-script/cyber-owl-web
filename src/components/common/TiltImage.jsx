import React, { useRef } from 'react';
import { motion, useMotionValue, useTransform, useSpring } from 'framer-motion';

export default function TiltImage({ src, alt, style }) {
    const ref = useRef(null);
    const x = useMotionValue(0.5);
    const y = useMotionValue(0.5);

    // Create smooth spring physics for the tilt
    const mouseX = useSpring(x, { stiffness: 300, damping: 30 });
    const mouseY = useSpring(y, { stiffness: 300, damping: 30 });

    const rotateX = useTransform(mouseY, [0, 1], [15, -15]);
    const rotateY = useTransform(mouseX, [0, 1], [-15, 15]);

    // Add brightness/glare effect based on angle
    const brightness = useTransform(mouseY, [0, 1], [1.1, 0.9]);

    const handleMouseMove = (e) => {
        if (!ref.current) return;
        const rect = ref.current.getBoundingClientRect();
        const width = rect.width;
        const height = rect.height;

        // Calculate normalized position (0 to 1)
        const normalizeX = (e.clientX - rect.left) / width;
        const normalizeY = (e.clientY - rect.top) / height;

        x.set(normalizeX);
        y.set(normalizeY);
    };

    const handleMouseLeave = () => {
        x.set(0.5);
        y.set(0.5);
    };

    return (
        <motion.div
            ref={ref}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            style={{
                perspective: 1000,
                display: 'inline-block',
                width: '100%',
                ...style
            }}
        >
            <motion.div
                style={{
                    rotateX,
                    rotateY,
                    filter: useTransform(brightness, b => `brightness(${b})`),
                    transformStyle: 'preserve-3d',
                }}
            >
                <img
                    src={src}
                    alt={alt}
                    style={{
                        width: '100%',
                        borderRadius: '16px',
                        boxShadow: '0 24px 48px rgba(0,0,0,0.2)',
                        border: '1px solid var(--border-color)',
                        display: 'block', // Prevent bottom spacing gap
                        ...style
                    }}
                />

                {/* Glossy reflection gradient */}
                <motion.div
                    style={{
                        position: 'absolute',
                        inset: 0,
                        borderRadius: '16px',
                        background: 'linear-gradient(125deg, rgba(255,255,255,0.3) 0%, rgba(255,255,255,0) 60%)',
                        zIndex: 10,
                        opacity: useTransform(mouseY, [0, 1], [0.6, 0]),
                        pointerEvents: 'none',
                    }}
                />
            </motion.div>
        </motion.div>
    );
}
