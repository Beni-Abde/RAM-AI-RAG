import { useEffect, useRef } from 'react';

interface Point {
    x: number;
    y: number;
    vx: number;
    vy: number;
    size: number;
}

export function ConnectivityMap({ className }: { className?: string }) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const animationRef = useRef<number>(0);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d', { alpha: true });
        if (!ctx) return;

        let points: Point[] = [];
        const connectionDistance = 150;
        const pointCount = 30; // Reduced from 50 to 30
        let lastFrameTime = performance.now();
        const targetFPS = 30; // Reduced from 60 to 30
        const frameInterval = 1000 / targetFPS;

        const resize = () => {
            if (canvas.parentElement) {
                const dpr = window.devicePixelRatio || 1;
                const rect = canvas.parentElement.getBoundingClientRect();

                canvas.width = rect.width * dpr;
                canvas.height = rect.height * dpr;
                canvas.style.width = `${rect.width}px`;
                canvas.style.height = `${rect.height}px`;

                ctx.scale(dpr, dpr);
                initPoints();
            }
        };

        const initPoints = () => {
            points = [];
            const width = canvas.width / (window.devicePixelRatio || 1);
            const height = canvas.height / (window.devicePixelRatio || 1);

            for (let i = 0; i < pointCount; i++) {
                points.push({
                    x: Math.random() * width,
                    y: Math.random() * height,
                    vx: (Math.random() - 0.5) * 0.3, // Reduced speed
                    vy: (Math.random() - 0.5) * 0.3,
                    size: Math.random() * 1.5 + 0.5,
                });
            }

            // Add stable hub
            points.push({
                x: width * 0.45,
                y: height * 0.45,
                vx: 0,
                vy: 0,
                size: 3
            });
        };

        const draw = (currentTime: number) => {
            const elapsed = currentTime - lastFrameTime;

            // Frame rate throttling
            if (elapsed < frameInterval) {
                animationRef.current = requestAnimationFrame(draw);
                return;
            }

            lastFrameTime = currentTime - (elapsed % frameInterval);

            const width = canvas.width / (window.devicePixelRatio || 1);
            const height = canvas.height / (window.devicePixelRatio || 1);

            ctx.clearRect(0, 0, width, height);

            // Update and draw points
            for (let i = 0; i < points.length; i++) {
                const point = points[i];

                // Update position
                point.x += point.vx;
                point.y += point.vy;

                // Bounce
                if (point.x < 0 || point.x > width) point.vx *= -1;
                if (point.y < 0 || point.y > height) point.vy *= -1;

                // Draw point
                ctx.beginPath();
                ctx.arc(point.x, point.y, point.size, 0, Math.PI * 2);
                ctx.fillStyle = i === points.length - 1 ? '#C8102E' : 'rgba(255, 255, 255, 0.6)';
                ctx.fill();

                // Draw connections - only check forward to avoid duplicates
                for (let j = i + 1; j < points.length; j++) {
                    const other = points[j];
                    const dx = point.x - other.x;
                    const dy = point.y - other.y;
                    const distSq = dx * dx + dy * dy; // Use squared distance
                    const maxDistSq = connectionDistance * connectionDistance;

                    if (distSq < maxDistSq) {
                        const alpha = 1 - Math.sqrt(distSq) / connectionDistance;
                        ctx.beginPath();
                        ctx.moveTo(point.x, point.y);
                        ctx.lineTo(other.x, other.y);
                        ctx.strokeStyle = `rgba(255, 255, 255, ${alpha * 0.3})`;
                        ctx.lineWidth = 0.5;
                        ctx.stroke();
                    }
                }
            }

            // Draw flight paths (simplified)
            const hub = points[points.length - 1];
            const targets = [points[0], points[Math.floor(pointCount / 3)], points[Math.floor(pointCount * 2 / 3)]];

            ctx.setLineDash([5, 5]);
            targets.forEach(target => {
                if (target) {
                    ctx.beginPath();
                    ctx.moveTo(hub.x, hub.y);
                    const cx = (hub.x + target.x) / 2;
                    const cy = Math.min(hub.y, target.y) - 30;
                    ctx.quadraticCurveTo(cx, cy, target.x, target.y);
                    ctx.strokeStyle = 'rgba(200, 16, 46, 0.25)';
                    ctx.lineWidth = 1;
                    ctx.stroke();
                }
            });
            ctx.setLineDash([]);

            animationRef.current = requestAnimationFrame(draw);
        };

        const resizeObserver = new ResizeObserver(resize);
        if (canvas.parentElement) {
            resizeObserver.observe(canvas.parentElement);
        }

        resize();
        draw(performance.now());

        return () => {
            resizeObserver.disconnect();
            if (animationRef.current) {
                cancelAnimationFrame(animationRef.current);
            }
        };
    }, []);

    return <canvas ref={canvasRef} className={className} />;
}
