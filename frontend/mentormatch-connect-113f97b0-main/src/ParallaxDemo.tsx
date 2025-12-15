import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import ParallaxLanding from './pages/ParallaxLanding';

// Simple demo app to showcase the parallax landing page
const ParallaxDemo: React.FC = () => {
    return (
        <Router>
            <Routes>
                <Route path="/" element={<ParallaxLanding />} />
            </Routes>
        </Router>
    );
};

export default ParallaxDemo;
