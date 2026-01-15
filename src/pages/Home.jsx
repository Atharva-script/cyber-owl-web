import React, { useEffect } from 'react';
import Hero from '../components/sections/Hero';
import Download from '../components/sections/Download';
import FeatureShowcase from '../components/sections/FeatureShowcase';
import Stats from '../components/sections/Stats';
import Perks from '../components/sections/Perks';
import HowItWorks from '../components/sections/HowItWorks';
import Testimonials from '../components/sections/Testimonials';
import CTABanner from '../components/sections/CTABanner';
import { useLocation } from 'react-router-dom';

export default function Home() {
    const location = useLocation();

    useEffect(() => {
        if (location.hash === '#download-section') {
            document.getElementById('download-section')?.scrollIntoView({ behavior: 'smooth' });
        }
    }, [location.hash]);

    return (
        <>
            <Hero />
            <Stats />
            <FeatureShowcase
                title="feature1.title"
                description="feature1.desc"
                image="/assets/dashboard.png"
                align="left"
                theme="light"
            />
            <HowItWorks />
            <Perks />
            <Testimonials />
            <CTABanner />
            <div id="download-section">
                <Download />
            </div>
        </>
    );
}
