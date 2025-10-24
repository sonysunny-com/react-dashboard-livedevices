"use client";
import Link from 'next/link'
import { useEffect, useRef } from "react";
import Image from 'next/image';

export default function Home() {
const canvasRef = useRef<HTMLCanvasElement | null>(null);

useEffect(() => {
  const canvas = canvasRef.current;
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const dpr = window.devicePixelRatio || 1;
  let width = window.innerWidth;
  let height = window.innerHeight;

  const resize = () => {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  resize();

  const particles: { x: number; y: number; dx: number; dy: number }[] = [];
  for (let i = 0; i < 60; i++) {
    particles.push({
      x: Math.random() * width,
      y: Math.random() * height,
      dx: (Math.random() - 0.5) * 1,
      dy: (Math.random() - 0.5) * 1,
    });
  }

  let rafId = 0;
  const draw = () => {
    // White background
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, width, height);

    // Draw particles and connecting lines
    ctx.fillStyle = "black"; // black particles
    ctx.lineWidth = 0.5;

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.x += p.dx;
      p.y += p.dy;

      if (p.x < 0 || p.x > width) p.dx *= -1;
      if (p.y < 0 || p.y > height) p.dy *= -1;

      // Draw particle
      ctx.beginPath();
      ctx.arc(p.x, p.y, 2, 0, Math.PI * 2);
      ctx.fill();

      // Draw lines to nearby particles
      for (let j = i + 1; j < particles.length; j++) {
        const p2 = particles[j];
        const dist = Math.hypot(p.x - p2.x, p.y - p2.y);
        if (dist < 100) {
          const opacity = 1 - dist / 100; // fade with distance
          ctx.strokeStyle = `rgba(0,0,0,${opacity * 0.5})`;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.stroke();
        }
      }
    }

    rafId = requestAnimationFrame(draw);
  };

  draw();

  const handleResize = () => resize();

  window.addEventListener("resize", handleResize);

  return () => {
    window.removeEventListener("resize", handleResize);
    cancelAnimationFrame(rafId);
  };
}, []);



  return (
    <main className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden">
      {/* Background canvas */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 -z-10 pointer-events-none"
      />
      <div className="relative w-full max-w-[46rem] h-40 md:h-56 px-6">
        <Link
          href="https://sonysunny.com"
          target="_blank"// Opens in new tab
          rel="noopener noreferrer" //security best practice when using target="_blank"
          >
          <Image
          src="/sony-logo-02.png"
          alt="SonySunny logo"
          fill
          className='object-contain object-center rounded-lg'
          />
        </Link>
        
      </div>
      <div className="mt-6 text-center items-center flex flex-col gap-3">
        <h1 className="text-4xl font-extrabold tracking-tight">React Embedded Dashboard</h1>
        <p className="text-gray-600">Next.js 15 · React 19 · Recharts · MQTT over WebSockets by Sony Sunny</p>
        <Link href="/dashboard" className="inline-block rounded-xl border px-4 py-2 hover:shadow-sm hover:bg-lime-300">
          Open Dashboard
        </Link>
      </div>
    </main>
  )
}
