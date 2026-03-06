import { useRef, useEffect } from 'react';

// Intersection Observer Hook for Scroll Reveal
function useScrollReveal(options = { threshold: 0.1, rootMargin: '0px 0px -50px 0px' }) {
    const ref = useRef(null);

    useEffect(() => {
        const element = ref.current;
        if (!element) return;

        // Add initial styles
        element.style.opacity = '0';
        element.style.transform = 'translateY(20px)';
        element.style.transition = 'opacity 0.6s ease-out, transform 0.6s ease-out';

        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    element.style.opacity = '1';
                    element.style.transform = 'translateY(0)';
                    // Optional: Unobserve after revealing to animate only once
                    observer.unobserve(entry.target);
                }
            });
        }, options);

        observer.observe(element);

        return () => {
            if (element) {
                observer.unobserve(element);
            }
        };
    }, [options]);

    return ref;
}

// Wrapper Component for easy usage
export const ScrollReveal = ({ children, className = '', options, as: Component = 'div' }) => {
    const ref = useScrollReveal(options);
    return (
        <Component ref={ref} className={className}>
            {children}
        </Component>
    );
};
