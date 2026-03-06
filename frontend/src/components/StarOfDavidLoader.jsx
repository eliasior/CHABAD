import { useEffect, useState } from 'react';

/**
 * Animated Star of David loading screen.
 * A pen draws the ✡ shape with a stroke-dashoffset animation,
 * then fades out when loading completes.
 */
export default function StarOfDavidLoader() {
    const [visible, setVisible] = useState(true);

    // The Star of David is made of two overlapping equilateral triangles.
    // We use two separate path elements for the drawing effect.
    // Triangle 1: pointing up  △
    // Triangle 2: pointing down ▽

    const size = 160;
    const cx = size / 2;
    const cy = size / 2;
    const r = 60; // radius from center to vertex

    // Vertices for upward triangle △
    const upTop = `${cx},${cy - r}`;
    const upLeft = `${cx - r * Math.cos(Math.PI / 6)},${cy + r * Math.sin(Math.PI / 6)}`;
    const upRight = `${cx + r * Math.cos(Math.PI / 6)},${cy + r * Math.sin(Math.PI / 6)}`;
    const triangleUp = `M${upTop} L${upLeft} L${upRight} Z`;

    // Vertices for downward triangle ▽
    const downBottom = `${cx},${cy + r}`;
    const downLeft = `${cx - r * Math.cos(Math.PI / 6)},${cy - r * Math.sin(Math.PI / 6)}`;
    const downRight = `${cx + r * Math.cos(Math.PI / 6)},${cy - r * Math.sin(Math.PI / 6)}`;
    const triangleDown = `M${downBottom} L${downRight} L${downLeft} Z`;

    // Perimeter of an equilateral triangle with circumradius r
    const sideLength = r * Math.sqrt(3);
    const perimeter = sideLength * 3;

    return (
        <div className="flex flex-col h-screen items-center justify-center bg-zinc-950 gap-6">
            <div className="relative">
                {/* Glow effect behind */}
                <div className="absolute inset-0 blur-2xl opacity-30">
                    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
                        <path d={triangleUp} fill="none" stroke="#818cf8" strokeWidth="3" />
                        <path d={triangleDown} fill="none" stroke="#818cf8" strokeWidth="3" />
                    </svg>
                </div>

                {/* Main animated SVG */}
                <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="relative z-10">
                    {/* Triangle Up - draws first */}
                    <path
                        d={triangleUp}
                        fill="none"
                        stroke="url(#grad1)"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeDasharray={perimeter}
                        strokeDashoffset={perimeter}
                        className="animate-draw-star-1"
                    />
                    {/* Triangle Down - draws second with delay */}
                    <path
                        d={triangleDown}
                        fill="none"
                        stroke="url(#grad2)"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeDasharray={perimeter}
                        strokeDashoffset={perimeter}
                        className="animate-draw-star-2"
                    />
                    {/* Gradient definitions */}
                    <defs>
                        <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" stopColor="#818cf8" />
                            <stop offset="100%" stopColor="#a78bfa" />
                        </linearGradient>
                        <linearGradient id="grad2" x1="100%" y1="0%" x2="0%" y2="100%">
                            <stop offset="0%" stopColor="#a78bfa" />
                            <stop offset="100%" stopColor="#818cf8" />
                        </linearGradient>
                    </defs>
                </svg>

                {/* Pen/cursor dot that follows the drawing */}
                <div className="absolute top-0 left-0 w-full h-full pointer-events-none z-20">
                    <div className="animate-pen-glow w-2 h-2 rounded-full bg-indigo-400 shadow-[0_0_12px_4px_rgba(129,140,248,0.6)] absolute"
                        style={{ top: cy - r - 4, left: cx - 4 }}
                    />
                </div>
            </div>

            {/* Subtle pulsing text */}
            <p className="text-zinc-600 text-sm font-medium animate-pulse tracking-widest">
                טוען...
            </p>

            {/* CSS Animations */}
            <style>{`
                @keyframes drawStar1 {
                    0% {
                        stroke-dashoffset: ${perimeter};
                    }
                    50% {
                        stroke-dashoffset: 0;
                    }
                    100% {
                        stroke-dashoffset: 0;
                    }
                }
                @keyframes drawStar2 {
                    0% {
                        stroke-dashoffset: ${perimeter};
                    }
                    40% {
                        stroke-dashoffset: ${perimeter};
                    }
                    90% {
                        stroke-dashoffset: 0;
                    }
                    100% {
                        stroke-dashoffset: 0;
                    }
                }
                .animate-draw-star-1 {
                    animation: drawStar1 2.2s ease-in-out infinite;
                }
                .animate-draw-star-2 {
                    animation: drawStar2 2.2s ease-in-out infinite;
                }
                @keyframes penGlow {
                    0%, 100% { opacity: 1; transform: scale(1); }
                    50% { opacity: 0.5; transform: scale(1.5); }
                }
                .animate-pen-glow {
                    animation: penGlow 1.1s ease-in-out infinite;
                }
            `}</style>
        </div>
    );
}
