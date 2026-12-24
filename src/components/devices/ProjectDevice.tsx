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

    const rotateX = ((y - centerY) / centerY) * -4; // Restrained 4 deg tilt max
    const rotateY = ((x - centerX) / centerX) * 4;
    setRotate({ x: rotateX, y: rotateY });
  };

  const handleMouseEnter = () => setIsHovered(true);
  const handleMouseLeave = () => {
    setIsHovered(false);
    setRotate({ x: 0, y: 0 });
  };

  const [imgError, setImgError] = useState(false);
  const fallbackImage = '/assets/qa-exploratory-testing.jpg';
  const displayImage = !imgError && image ? image : fallbackImage;

  // 1. MOBILE SMARTPHONE MOCKUP (Realistic iPhone Pro chassis)
  if (type === 'mobile') {
    return (
      <div
        ref={containerRef}
        onMouseMove={handleMouseMove}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        className={`relative flex items-center justify-center p-2 select-none ${className}`}
        style={{ perspective: '1000px' }}
      >
        <div
          className="relative w-[240px] sm:w-[270px] aspect-[9/19] rounded-[44px] p-3 bg-[#1C1D16] shadow-[0_24px_50px_-16px_rgba(20,21,15,0.38)] border border-[#14150F]/35 transition-transform duration-200 ease-out will-change-transform"
          style={{
            transform: `rotateX(${rotate.x}deg) rotateY(${rotate.y}deg)`
          }}
        >
          {/* Inner bezel */}
          <div className="relative w-full h-full rounded-[34px] overflow-hidden bg-[#14150F] border border-black/80 flex flex-col">
            {/* Dynamic Island Pill */}
            <div className="absolute top-2.5 left-1/2 -translate-x-1/2 z-20 w-20 h-5 bg-black rounded-full border border-white/10 flex items-center justify-end px-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#C8FF3D]/80" />
            </div>

            {/* Screen Content */}
            {imgError ? (
              <div className="w-full h-full bg-[#E9E5DA] flex items-center justify-center p-6 text-center text-xs font-mono text-[#14150F]/70">
                {title}
              </div>
            ) : (
              <img
                src={displayImage}
                alt={title}
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="w-full h-full object-cover object-top transition-transform duration-500 hover:scale-105"
                loading="lazy"
              />
            )}

            {/* Subtle Screen Reflection */}
            <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/[0.04] to-transparent pointer-events-none" />

            {/* Home indicator bar */}
            <div className="absolute bottom-1.5 left-1/2 -translate-x-1/2 w-24 h-1 bg-white/40 rounded-full z-20 pointer-events-none" />
          </div>
        </div>
      </div>
    );
  }

  // 2. LAPTOP MOCKUP (Realistic MacBook Pro chassis)
  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className={`relative flex flex-col items-center justify-center p-2 select-none ${className}`}
      style={{ perspective: '1200px' }}
    >
      <div
        className="relative w-full max-w-[580px] transition-transform duration-200 ease-out will-change-transform"
        style={{
          transform: `rotateX(${rotate.x}deg) rotateY(${rotate.y}deg)`
        }}
      >
        {/* Screen Display Lid */}
        <div className="relative aspect-[16/10] rounded-t-2xl p-2.5 sm:p-3 bg-[#1C1D16] border-t border-x border-[#14150F]/30 shadow-[0_24px_48px_-16px_rgba(20,21,15,0.35)] flex flex-col">
          {/* Bezel inner */}
          <div className="relative w-full h-full rounded-lg overflow-hidden bg-[#14150F] border border-black">
            {/* Camera notch */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-14 h-3 bg-black rounded-b-md z-20 flex items-center justify-center">
              <span className="w-1.5 h-1.5 rounded-full bg-neutral-800 border border-neutral-700" />
            </div>

            {/* Screen Content */}
            {imgError ? (
              <div className="w-full h-full bg-[#E9E5DA] flex items-center justify-center p-6 text-center text-xs font-mono text-[#14150F]/70">
                {title}
              </div>
            ) : (
              <img
                src={displayImage}
                alt={title}
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="w-full h-full object-cover object-center transition-transform duration-500 hover:scale-[1.03]"
                loading="lazy"
              />
            )}

            {/* Screen Glass Reflection */}
            <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/[0.03] to-transparent pointer-events-none" />
          </div>
        </div>

        {/* Laptop Base & Lip */}
        <div className="relative w-full h-3 sm:h-3.5 bg-[#26271F] rounded-b-lg border-b border-x border-[#14150F]/30 flex items-center justify-center shadow-md">
          {/* Thumb opening groove */}
          <div className="w-16 h-1 sm:h-1.5 bg-[#14150F] rounded-b-sm border-t border-white/10" />
        </div>

        {/* Laptop Foot Pads shadow */}
        <div className="w-[94%] mx-auto h-1.5 bg-[#14150F]/25 blur-xs rounded-full" />
      </div>
    </div>
  );
};
