import React, { useEffect } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';

const Background = () => {
    // Mouse coordinates (normalized 0-1)
    const mouseX = useMotionValue(0.5);
    const mouseY = useMotionValue(0.5);

    // Smooth spring physics for the flashlight movement
    const smoothX = useSpring(mouseX, { stiffness: 100, damping: 20 });
    const smoothY = useSpring(mouseY, { stiffness: 100, damping: 20 });

    // Map normalized coordinates to pixel values/percentages for CSS
    // Assuming window size is variable, we'll use percentages for the gradient center
    const gradientX = useTransform(smoothX, value => `${value * 100}%`);
    const gradientY = useTransform(smoothY, value => `${value * 100}%`);

    useEffect(() => {
        const handleMouseMove = (e) => {
            // Update mouse coordinates based on viewport position
            const { clientX, clientY } = e;
            const { innerWidth, innerHeight } = window;

            mouseX.set(clientX / innerWidth);
            mouseY.set(clientY / innerHeight);
        };

        window.addEventListener('mousemove', handleMouseMove);
        return () => window.removeEventListener('mousemove', handleMouseMove);
    }, [mouseX, mouseY]);

    return (
        <div style={{
            position: 'fixed',
            inset: 0,
            zIndex: -1,
            pointerEvents: 'none',
            overflow: 'hidden',
            background: 'var(--bg-color)',
            transition: 'background-color 0.3s ease'
        }}>
            {/* 1. Base Grid Pattern */}
            <div style={{
                position: 'absolute',
                inset: 0,
                backgroundImage: `
                    linear-gradient(var(--border-color) 1px, transparent 1px),
                    linear-gradient(90deg, var(--border-color) 1px, transparent 1px)
                `,
                backgroundSize: '50px 50px',
                opacity: 0.1, // Subtle grid visibility
            }} />

            {/* 2. Moving Purple Flashlight/Glow */}
            <motion.div
                style={{
                    position: 'absolute',
                    inset: 0,
                    background: useTransform(
                        [gradientX, gradientY],
                        ([x, y]) => `radial-gradient(600px circle at ${x} ${y}, rgba(122, 47, 232, 0.15), transparent 40%)`
                    ),
                    mixBlendMode: 'screen', // Helps it blend nicely over the grid
                }}
            />

            {/* 3. Optional: Highlight grid lines under the mouse (Advanced effect) 
                This creates the effect that grid lines light up more near the mouse. 
                We overlay a second grid with higher opacity, masked by the mouse gradient.
            */}
            <motion.div
                style={{
                    position: 'absolute',
                    inset: 0,
                    backgroundImage: `
                        linear-gradient(var(--primary) 1px, transparent 1px),
                        linear-gradient(90deg, var(--primary) 1px, transparent 1px)
                    `,
                    backgroundSize: '50px 50px',
                    opacity: 0.3, // Brighter grid lines
                    maskImage: useTransform(
                        [gradientX, gradientY],
                        ([x, y]) => `radial-gradient(300px circle at ${x} ${y}, black, transparent)`
                    ),
                    WebkitMaskImage: useTransform(
                        [gradientX, gradientY],
                        ([x, y]) => `radial-gradient(300px circle at ${x} ${y}, black, transparent)`
                    ),
                }}
            />
        </div>
    );
};

export default Background;
