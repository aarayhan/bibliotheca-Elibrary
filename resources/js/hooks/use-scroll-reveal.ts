import { useEffect, useRef } from 'react';

/**
 * Attaches IntersectionObserver to add `.visible` class
 * to elements with `.fade-in-up` — triggers CSS transition.
 */
export function useScrollReveal(selector = '.fade-in-up') {
    const containerRef = useRef<HTMLElement | null>(null);

    useEffect(() => {
        const elements = document.querySelectorAll<HTMLElement>(selector);
        if (!elements.length) return;

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('visible');
                        observer.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.1, rootMargin: '0px 0px -40px 0px' },
        );

        elements.forEach((el) => observer.observe(el));
        return () => observer.disconnect();
    }, [selector]);

    return containerRef;
}
