import { useEffect, useRef, useMemo } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import './TextScrollReveal.css';

gsap.registerPlugin(ScrollTrigger);

const TextScrollReveal = ({
    children,
    scrollContainerRef,
    enableBlur = true,
    baseOpacity = 0.1,
    baseRotation = 3,
    blurStrength = 4,
    containerClassName = '',
    textClassName = '',
    rotationEnd = 'bottom bottom',
    wordAnimationEnd = 'bottom bottom'
}) => {
    const containerRef = useRef(null);

    const splitText = useMemo(() => {
        const text = typeof children === 'string' ? children : '';
        return text.split(/(\s+)/).map((word, index) => {
            if (word.match(/^\s+$/)) return word;
            return (
                <span className="word" key={index}>
                    {word}
                </span>
            );
        });
    }, [children]);

    useEffect(() => {
        const el = containerRef.current;
        if (!el) return;

        const wordElements = el.querySelectorAll('.word');

        // Initial invisible state
        gsap.set(wordElements, {
            opacity: baseOpacity,
            filter: enableBlur ? `blur(${blurStrength}px)` : 'none',
            rotate: baseRotation,
            transformOrigin: '0% 50%'
        });

        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    // Play animation when entering viewport
                    gsap.to(
                        wordElements,
                        {
                            opacity: 1,
                            filter: 'blur(0px)',
                            rotate: 0,
                            duration: 0.8,
                            ease: "power2.out",
                            stagger: 0.1
                        }
                    );
                    observer.unobserve(el);
                }
            });
        }, { threshold: 0.1 }); // Trigger when 10% visible

        observer.observe(el);

        return () => {
            observer.disconnect();
        };
    }, [enableBlur, baseRotation, baseOpacity, blurStrength]);

    return (
        <div ref={containerRef} className={`scroll-reveal ${containerClassName}`}>
            <div className={`scroll-reveal-text ${textClassName}`}>{splitText}</div>
        </div>
    );
};

export default TextScrollReveal;
