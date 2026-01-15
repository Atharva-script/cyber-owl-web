import React, { useEffect } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { useTheme } from '../../context/ThemeContext';

const Background = () => {
    const { theme } = useTheme();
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
                opacity: theme === 'light' ? 0.1 : 0.02, // Almost invisible static grid in dark mode
            }} />

            {/* 2. Moving Purple Flashlight/Glow - Hidden in Dark Mode */}
            <motion.div
                style={{
                    position: 'absolute',
                    inset: 0,
                    background: useTransform(
                        [gradientX, gradientY],
                        ([x, y]) => `radial-gradient(600px circle at ${x} ${y}, rgba(122, 47, 232, 0.15), transparent 40%)`
                    ),
                    mixBlendMode: 'screen',
                    opacity: theme === 'light' ? 1 : 0, // Keep glow hidden as requested ("remove light concentration")
                }}
            />

            {/* 3. Mouse Tracking Grid Highlight - Visible in both modes now */}
            <motion.div
                style={{
                    position: 'absolute',
                    inset: 0,
                    backgroundImage: `
                        linear-gradient(rgba(122, 47, 232, 1) 1px, transparent 1px),
                        linear-gradient(90deg, rgba(122, 47, 232, 1) 1px, transparent 1px)
                    `,
                    backgroundSize: '50px 50px',
                    opacity: 1, // Prominent grid lines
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
