import React, { useEffect, useRef, useState } from 'react';
import './ParallaxLanding.css';

const ParallaxLanding: React.FC = () => {
    const [scrollProgress, setScrollProgress] = useState(0);
    const heroRef = useRef<HTMLDivElement>(null);
    const sectionsRef = useRef<(HTMLDivElement | null)[]>([]);
    const cardsRef = useRef<(HTMLDivElement | null)[]>([]);

    useEffect(() => {
        const handleScroll = () => {
            const scrollTop = window.scrollY;
            const docHeight = document.documentElement.scrollHeight - window.innerHeight;
            const progress = scrollTop / docHeight;
            setScrollProgress(progress);

            // Hero parallax and zoom
            if (heroRef.current) {
                const heroProgress = Math.min(scrollTop / window.innerHeight, 1);
                const scale = 1 + heroProgress * 0.15; // Zoom from 1.0 to 1.15
                const translateY = heroProgress * 20; // Slight upward movement

                const heroBackground = heroRef.current.querySelector('.hero-background') as HTMLDivElement;
                const heroForeground = heroRef.current.querySelector('.hero-foreground') as HTMLDivElement;

                if (heroBackground) {
                    heroBackground.style.transform = `translate3d(0, ${translateY}px, 0) scale(${scale})`;
                }

                if (heroForeground) {
                    const fgTranslateY = heroProgress * -50; // Move up faster than background
                    const fgScale = 1 + heroProgress * 0.05; // Minimal zoom
                    heroForeground.style.transform = `translate3d(0, ${fgTranslateY}px, 0) scale(${fgScale})`;
                }

                // Scroll indicator
                const scrollIndicator = heroRef.current.querySelector('.scroll-indicator') as HTMLDivElement;
                if (scrollIndicator) {
                    scrollIndicator.style.opacity = `${1 - heroProgress * 2}`;
                    scrollIndicator.style.transform = `translate3d(0, ${heroProgress * 30}px, 0)`;
                }
            }

            // Section parallax
            sectionsRef.current.forEach((section, index) => {
                if (!section) return;

                const rect = section.getBoundingClientRect();
                const elementTop = rect.top;
                const elementHeight = rect.height;
                const windowHeight = window.innerHeight;

                // Calculate progress through viewport
                const sectionProgress = Math.max(0, Math.min(1,
                    (windowHeight - elementTop) / (windowHeight + elementHeight)
                ));

                const background = section.querySelector('.section-background') as HTMLDivElement;
                const midground = section.querySelector('.section-midground') as HTMLDivElement;
                const foreground = section.querySelector('.section-foreground') as HTMLDivElement;

                if (background) {
                    // Background: slowest movement, zoom in
                    const bgTranslate = (sectionProgress - 0.5) * -50;
                    const bgScale = 1 + sectionProgress * 0.1;
                    background.style.transform = `translate3d(0, ${bgTranslate}px, 0) scale(${bgScale})`;
                }

                if (midground) {
                    // Midground: medium speed, subtle zoom
                    const mgTranslate = (sectionProgress - 0.5) * -30;
                    const mgScale = 1 + sectionProgress * 0.06;
                    midground.style.transform = `translate3d(0, ${mgTranslate}px, 0) scale(${mgScale})`;
                }

                if (foreground) {
                    // Foreground: minimal parallax
                    const fgTranslate = (sectionProgress - 0.5) * -15;
                    foreground.style.transform = `translate3d(0, ${fgTranslate}px, 0)`;
                }
            });

            // Card zoom effects
            cardsRef.current.forEach((card) => {
                if (!card) return;

                const rect = card.getBoundingClientRect();
                const windowHeight = window.innerHeight;

                // Check if card is in viewport
                const inView = rect.top < windowHeight * 0.8 && rect.bottom > windowHeight * 0.2;

                if (inView) {
                    const cardProgress = Math.max(0, Math.min(1,
                        (windowHeight * 0.8 - rect.top) / (windowHeight * 0.6)
                    ));

                    const cardBg = card.querySelector('.card-background') as HTMLDivElement;
                    const cardContent = card.querySelector('.card-content') as HTMLDivElement;

                    if (cardBg) {
                        const bgScale = 1 + cardProgress * 0.08;
                        cardBg.style.transform = `scale(${bgScale})`;
                    }

                    if (cardContent) {
                        const opacity = Math.min(1, cardProgress * 1.5);
                        const translateY = (1 - cardProgress) * 30;
                        cardContent.style.opacity = `${opacity}`;
                        cardContent.style.transform = `translate3d(0, ${translateY}px, 0)`;
                    }

                    card.classList.add('in-view');
                }
            });
        };

        // Smooth scroll handling with RAF
        let ticking = false;
        const onScroll = () => {
            if (!ticking) {
                window.requestAnimationFrame(() => {
                    handleScroll();
                    ticking = false;
                });
                ticking = true;
            }
        };

        window.addEventListener('scroll', onScroll, { passive: true });
        handleScroll(); // Initial call

        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    return (
        <div className="parallax-container">
            {/* Hero Section */}
            <section className="hero-section" ref={heroRef}>
                <div className="hero-background">
                    <div className="hero-gradient"></div>
                </div>
                <div className="hero-foreground">
                    <h1 className="hero-title">Premium Experience</h1>
                    <p className="hero-subtitle">Scroll to explore depth and motion</p>
                </div>
                <div className="scroll-indicator">
                    <div className="scroll-arrow"></div>
                </div>
            </section>

            {/* Parallax Section 1 */}
            <section
                className="parallax-section section-1"
                ref={(el) => (sectionsRef.current[0] = el as HTMLDivElement | null)}
            >
                <div className="section-background"></div>
                <div className="section-midground">
                    <div className="section-content">
                        <h2>Layered Depth</h2>
                        <p>Experience multi-dimensional scrolling</p>
                    </div>
                </div>
                <div className="section-foreground"></div>
            </section>

            {/* Pinned Section with Continuous Zoom */}
            <section
                className="parallax-section pinned-section"
                ref={(el) => (sectionsRef.current[1] = el as HTMLDivElement | null)}
            >
                <div className="section-background pinned-bg"></div>
                <div className="section-foreground">
                    <div className="pinned-content">
                        <h2>Immersive Motion</h2>
                        <p>Background zooms as you scroll</p>
                    </div>
                </div>
            </section>

            {/* Card Grid Section */}
            <section className="cards-section">
                <h2 className="cards-title">Scroll-Activated Cards</h2>
                <div className="cards-grid">
                    {[1, 2, 3, 4].map((index) => (
                        <div
                            key={index}
                            className="parallax-card"
                            ref={(el) => (cardsRef.current[index - 1] = el as HTMLDivElement | null)}
                        >
                            <div className="card-background"></div>
                            <div className="card-content">
                                <h3>Feature {index}</h3>
                                <p>Zooms and fades into view</p>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {/* Parallax Section 2 */}
            <section
                className="parallax-section section-2"
                ref={(el) => (sectionsRef.current[2] = el as HTMLDivElement | null)}
            >
                <div className="section-background"></div>
                <div className="section-midground">
                    <div className="section-content">
                        <h2>Cinematic Flow</h2>
                        <p>Smooth, natural transitions</p>
                    </div>
                </div>
                <div className="section-foreground"></div>
            </section>

            {/* Final Section */}
            <section className="final-section">
                <div className="final-content">
                    <h2>The Journey Continues</h2>
                    <p>Elegant scroll-linked motion</p>
                </div>
            </section>
        </div>
    );
};

export default ParallaxLanding;
