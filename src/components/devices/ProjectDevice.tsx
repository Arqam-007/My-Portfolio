import React, { useRef, useState } from 'react';

interface ProjectDeviceProps {
  type?: 'desktop' | 'laptop' | 'mobile' | 'tablet';
  image: string;
  title?: string;
  className?: string;
}

export const ProjectDevice: React.FC<ProjectDeviceProps> = ({
  type = 'laptop',
  image,
  title = 'Project Preview',
  className = ''
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [rotate, setRotate] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rotateX = ((y - centerY) / centerY) * -6; // max 6 deg tilt
    const rotateY = ((x - centerX) / centerX) * 6;
    setRotate({ x: rotateX, y: rotateY });
  };

  const handleMouseEnter = () => setIsHovered(true);
  const handleMouseLeave = () => {
    setIsHovered(false);
    setRotate({ x: 0, y: 0 });
  };

  const fallbackImage = 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80';
  const displayImage = image || fallbackImage;

  // 1. MOBILE SMARTPHONE MOCKUP
  if (type === 'mobile') {
    return (
      <div
        ref={containerRef}
        onMouseMove={handleMouseMove}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        className={`relative perspective-1000 flex items-center justify-center p-4 select-none ${className}`}
      >
        <div
          className="relative w-[240px] sm:w-[280px] aspect-[9/19] rounded-[42px] p-2.5 bg-gradient-to-b from-zinc-700 via-zinc-900 to-black shadow-2xl shadow-indigo-950/40 border border-white/20 transition-transform duration-200 ease-out will-change-transform"
          style={{
            transform: `perspective(1000px) rotateX(${rotate.x}deg) rotateY(${rotate.y}deg) scale3d(${isHovered ? 1.02 : 1}, ${isHovered ? 1.02 : 1}, 1)`
          }}
        >
          {/* Inner bezel */}
          <div className="relative w-full h-full rounded-[34px] overflow-hidden bg-black border border-white/10 flex flex-col">
            {/* Dynamic Island Pill */}
            <div className="absolute top-2.5 left-1/2 -translate-x-1/2 z-20 w-20 h-5 bg-black rounded-full border border-white/10 flex items-center justify-end px-2">
              <span className="w-2 h-2 rounded-full bg-indigo-500/80" />
            </div>

            {/* Screen Content */}
            <img
              src={displayImage}
              alt={title}
              className="w-full h-full object-cover object-top"
              loading="lazy"
            />

            {/* Subtle Screen Reflection */}
            <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/[0.04] to-transparent pointer-events-none" />

            {/* Home indicator bar */}
            <div className="absolute bottom-1.5 left-1/2 -translate-x-1/2 w-24 h-1 bg-white/40 rounded-full z-20 pointer-events-none" />
          </div>
        </div>
      </div>
    );
  }

  // 2. DESKTOP MONITOR MOCKUP
  if (type === 'desktop') {
    return (
      <div
        ref={containerRef}
        onMouseMove={handleMouseMove}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        className={`relative perspective-1000 flex flex-col items-center justify-center p-2 select-none ${className}`}
      >
        <div
          className="relative w-full max-w-[560px] aspect-[16/10] rounded-xl p-2 bg-gradient-to-b from-zinc-700 via-zinc-900 to-black shadow-2xl shadow-indigo-950/40 border border-white/20 transition-transform duration-200 ease-out will-change-transform flex flex-col"
          style={{
            transform: `perspective(1000px) rotateX(${rotate.x}deg) rotateY(${rotate.y}deg) scale3d(${isHovered ? 1.02 : 1}, ${isHovered ? 1.02 : 1}, 1)`
          }}
        >
          {/* Screen Display */}
          <div className="relative w-full h-full rounded-lg overflow-hidden bg-black border border-white/10">
            {/* Camera dot */}
            <div className="absolute top-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 bg-black rounded-full border border-white/20 z-20" />

            <img
              src={displayImage}
              alt={title}
              className="w-full h-full object-cover object-top"
              loading="lazy"
            />

            <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/[0.03] to-transparent pointer-events-none" />
          </div>

          {/* Monitor Chin / Logo */}
          <div className="h-4 flex items-center justify-center">
            <div className="w-1.5 h-1.5 rounded-full bg-zinc-600" />
          </div>
        </div>

        {/* Monitor Stand */}
        <div className="w-16 h-8 bg-gradient-to-b from-zinc-700 to-zinc-900 border-x border-white/10 shadow-md" />
        <div className="w-36 h-2 bg-gradient-to-r from-zinc-800 via-zinc-600 to-zinc-800 rounded-full border border-white/10 shadow-lg" />
      </div>
    );
  }

  // 3. TABLET MOCKUP
  if (type === 'tablet') {
    return (
      <div
        ref={containerRef}
        onMouseMove={handleMouseMove}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        className={`relative perspective-1000 flex items-center justify-center p-3 select-none ${className}`}
      >
        <div
          className="relative w-full max-w-[460px] aspect-[4/3] rounded-[28px] p-2 bg-gradient-to-b from-zinc-700 via-zinc-900 to-black shadow-2xl shadow-indigo-950/40 border border-white/20 transition-transform duration-200 ease-out will-change-transform"
          style={{
            transform: `perspective(1000px) rotateX(${rotate.x}deg) rotateY(${rotate.y}deg) scale3d(${isHovered ? 1.02 : 1}, ${isHovered ? 1.02 : 1}, 1)`
          }}
        >
          <div className="relative w-full h-full rounded-[22px] overflow-hidden bg-black border border-white/10">
            <img
              src={displayImage}
              alt={title}
              className="w-full h-full object-cover object-top"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/[0.04] to-transparent pointer-events-none" />
          </div>
        </div>
      </div>
    );
  }

  // 4. LAPTOP MOCKUP (Default)
  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className={`relative perspective-1000 flex flex-col items-center justify-center p-2 select-none ${className}`}
    >
      {/* Laptop Screen Lid */}
      <div
        className="relative w-full max-w-[540px] aspect-[16/10] rounded-t-xl rounded-b-sm p-2 bg-gradient-to-b from-zinc-700 via-zinc-900 to-black shadow-2xl shadow-indigo-950/40 border border-white/20 transition-transform duration-200 ease-out will-change-transform"
        style={{
          transform: `perspective(1000px) rotateX(${rotate.x}deg) rotateY(${rotate.y}deg) scale3d(${isHovered ? 1.02 : 1}, ${isHovered ? 1.02 : 1}, 1)`
        }}
      >
        {/* Screen Display */}
        <div className="relative w-full h-full rounded-t-lg rounded-b-xs overflow-hidden bg-black border border-white/10">
          {/* Top Camera Notch */}
          <div className="absolute top-0.5 left-1/2 -translate-x-1/2 w-8 h-2 bg-black rounded-b-md flex items-center justify-center z-20">
            <span className="w-1 h-1 rounded-full bg-indigo-500/70" />
          </div>

          <img
            src={displayImage}
            alt={title}
            className="w-full h-full object-cover object-top"
            loading="lazy"
          />

          {/* Light Reflection Sweep */}
          <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/[0.03] to-transparent pointer-events-none" />
        </div>
      </div>

      {/* Laptop Keyboard Base */}
      <div className="relative w-[108%] max-w-[580px] h-3 bg-gradient-to-b from-zinc-700 to-zinc-900 rounded-b-xl border-x border-b border-white/20 shadow-xl flex items-center justify-center">
        {/* Notch opener indent */}
        <div className="w-16 h-1 bg-zinc-950 rounded-full" />
      </div>
    </div>
  );
};
