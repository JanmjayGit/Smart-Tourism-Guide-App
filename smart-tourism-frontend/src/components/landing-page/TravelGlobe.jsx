import { useEffect, useRef } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Euler, Matrix4, Vector3, QuadraticBezierCurve3 } from 'three';
import { feature } from 'topojson-client';
import atlas from 'world-atlas/land-110m.json';

const rad = Math.PI / 180;
function point(lon, lat) {
    return new Vector3().setFromSphericalCoords(1, (90 - lat) * rad, lon * rad);
}

// Sample Natural Earth land once in longitude/latitude space. Project only the
// visible hemisphere into the canvas so the preview works without a GPU context.
function landPoints() {
    const mask = document.createElement('canvas');
    mask.width = 720;
    mask.height = 360;
    const ctx = mask.getContext('2d');
    for (const { geometry } of feature(atlas, atlas.objects.land).features) {
        const polygons = geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates;
        for (const polygon of polygons) {
            ctx.beginPath();
            for (const ring of polygon) {
                ctx.moveTo(360 + ring[0][0] * 2, 180 - ring[0][1] * 2);
                for (const [lon, lat] of ring) ctx.lineTo(360 + lon * 2, 180 - lat * 2);
                ctx.closePath();
            }
            ctx.fill('evenodd');
        }
    }
    const pixels = ctx.getImageData(0, 0, 720, 360).data;
    const points = [];
    for (let lat = -85; lat <= 85; lat += 1.5) {
        for (let lon = -180; lon < 180; lon += 1.5 / Math.cos(lat * rad)) {
            const i = Math.floor(180 - lat * 2) * 720 + Math.floor(360 + lon * 2);
            if (pixels[i * 4 + 3] > 128) points.push(point(lon, lat));
        }
    }
    return points;
}

const stops = [[77, 28], [28, 41], [104, 1], [139, 36], [55, 25], [78, 11]].map(pair => point(...pair));
const paths = [[1, 0], [0, 3], [3, 2], [2, 5], [5, 4], [4, 1]].map(([i, j]) => {
    const control = stops[i].clone().add(stops[j]).normalize().multiplyScalar(1.38);
    return new QuadraticBezierCurve3(stops[i], control, stops[j]).getPoints(50);
});
const grid = Array.from({ length: 12 }, (_, i) =>
    Array.from({ length: 91 }, (_, j) => point(30 * i, 2 * j - 90)));
for (let lat = -60; lat <= 60; lat += 20) {
    grid.push(Array.from({ length: 181 }, (_, j) => point(j * 2, lat)));
}

let land;

export default function TravelGlobe() {
    const canvas = useRef(null);
    const reduced = useReducedMotion();

    useEffect(() => {
        const element = canvas.current;
        const ctx = element.getContext('2d');
        if (!ctx) return;
        land ??= landPoints();
        const rotation = new Matrix4();
        const v = new Vector3();
        let angle = 0, frame, last = 0, visible = false;

        function draw() {
            const size = element.width;
            const r = size * 0.423;
            rotation.makeRotationFromEuler(new Euler(0.39, -1.37 + 0.22 * Math.sin(angle), -0.15, 'ZXY'));
            ctx.setTransform(r, 0, 0, -r, size / 2, size / 2);
            ctx.clearRect(-2, -2, 4, 4);
            function dot(x, y, radius, fill) {
                ctx.beginPath();
                ctx.arc(x, y, radius, 0, Math.PI * 2);
                ctx.fillStyle = fill;
                ctx.fill();
            }
            function lines(groups, color, width) {
                ctx.beginPath();
                for (const line of groups) {
                    let drawing = false;
                    for (const p of line) {
                        v.copy(p).applyMatrix4(rotation);
                        if (v.z < 0) { drawing = false; continue; }
                        if (drawing) ctx.lineTo(v.x, v.y);
                        else ctx.moveTo(v.x, v.y);
                        drawing = true;
                    }
                }
                ctx.strokeStyle = color;
                ctx.lineWidth = width;
                ctx.stroke();
            }
            dot(0, 0, 1.006, '#75806b');
            dot(0, 0, 1, '#fdfdf8');
            lines(grid, '#cbd2bf', 0.003);
            ctx.fillStyle = '#6b8064';
            for (const p of land) {
                v.copy(p).applyMatrix4(rotation);
                if (v.z <= 0) continue;
                const d = 0.016 * Math.sqrt(v.z);
                ctx.fillRect(v.x - d / 2, v.y - d / 2, d, d);
            }
            lines(paths, '#8d5406', 0.008);
            for (const p of stops) {
                v.copy(p).applyMatrix4(rotation);
                if (v.z <= 0) continue;
                dot(v.x, v.y, 0.039, '#111');
                dot(v.x, v.y, 0.03, '#eea022');
                dot(v.x, v.y, 0.012, '#fdfdf9');
            }
        }

        function tick(now) {
            if (now - last >= 50) {
                angle += Math.min(100, now - last) / 6500;
                last = now;
                draw();
            }
            frame = requestAnimationFrame(tick);
        }
        const preference = matchMedia('(prefers-reduced-motion: reduce)');
        function sync() {
            cancelAnimationFrame(frame);
            if (visible && !document.hidden && !preference.matches) frame = requestAnimationFrame(tick);
        }
        const observer = new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
            sync();
        });
        observer.observe(element);
        preference.addEventListener('change', sync);
        document.addEventListener('visibilitychange', sync);
        draw();
        return () => {
            cancelAnimationFrame(frame);
            observer.disconnect();
            preference.removeEventListener('change', sync);
            document.removeEventListener('visibilitychange', sync);
        };
    }, []);

    return <motion.canvas ref={canvas} width={880} height={880} aria-hidden="true"
        initial={reduced ? false : { opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }} transition={{ duration: reduced ? 0 : 0.35 }}
        className="pointer-events-none absolute inset-0 m-auto h-full max-w-full object-contain" />;
}
