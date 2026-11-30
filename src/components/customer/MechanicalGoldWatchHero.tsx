import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, Zap, Sparkles, Eye, Compass, ShieldCheck } from 'lucide-react';

interface MechanicalGoldWatchHeroProps {
  lightingMode?: 'obsidian' | 'midnight' | 'emerald';
  onInspectWatch?: () => void;
}

export const MechanicalGoldWatchHero: React.FC<MechanicalGoldWatchHeroProps> = ({
  lightingMode = 'obsidian',
  onInspectWatch,
}) => {
  const [isPlaying, setIsPlaying] = useState(true);
  const [speedMultiplier, setSpeedMultiplier] = useState<number>(1);
  const [useRealTime, setUseRealTime] = useState<boolean>(true);
  const [time, setTime] = useState(() => new Date());
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  // Time ticker
  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      setTime(new Date());
    }, 50);
    return () => clearInterval(interval);
  }, [isPlaying]);

  // Handle mouse move for interactive studio light sheen
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    setMousePos({ x, y });
  };

  const handleMouseLeave = () => {
    setMousePos({ x: 0, y: 0 });
  };

  // Calculate clock hand angles
  const seconds = time.getSeconds() + time.getMilliseconds() / 1000;
  const minutes = time.getMinutes() + seconds / 60;
  const hours = (time.getHours() % 12) + minutes / 60;

  const secondDeg = useRealTime ? seconds * 6 : (seconds * 6 * speedMultiplier) % 360;
  const minuteDeg = useRealTime ? minutes * 6 : 10 * 6 + 10 * 0.5; // ~10:10 classic aesthetic if static
  const hourDeg = useRealTime ? hours * 30 : 10 * 30 + 10 * 0.5;

  // Background lighting style based on mode
  const getLightingGlow = () => {
    switch (lightingMode) {
      case 'emerald':
        return 'from-[#062016]/40 via-[#D4AF37]/10 to-transparent';
      case 'midnight':
        return 'from-[#0A1428]/50 via-[#D4AF37]/12 to-transparent';
      case 'obsidian':
      default:
        return 'from-[#D4AF37]/15 via-[#C5A059]/5 to-transparent';
    }
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative flex flex-col items-center justify-center select-none py-4 px-2"
    >
      {/* Studio Lighting Radial Spotlights */}
      <div
        className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] h-[520px] rounded-full bg-gradient-to-b ${getLightingGlow()} blur-[90px] pointer-events-none transition-all duration-700`}
      />

      {/* Dramatic Top Overhead Spotlight Cone */}
      <div
        className="absolute -top-12 left-1/2 -translate-x-1/2 w-[340px] h-[220px] bg-gradient-to-b from-[#FFF5D0]/10 via-[#D4AF37]/5 to-transparent blur-[50px] pointer-events-none"
        style={{
          transform: `translateX(calc(-50% + ${mousePos.x * 25}px))`,
          transition: 'transform 0.2s ease-out',
        }}
      />

      {/* Main Watch Assembly Container with 3D Tilt Effect */}
      <div
        className="relative transition-transform duration-300 ease-out"
        style={{
          transform: `perspective(1000px) rotateX(${mousePos.y * -6}deg) rotateY(${mousePos.x * 6}deg)`,
        }}
      >
        {/* SVG Mechanical Masterpiece */}
        <svg
          viewBox="0 0 500 500"
          className="w-[340px] h-[340px] sm:w-[420px] sm:h-[420px] md:w-[480px] md:h-[480px] drop-shadow-[0_25px_50px_rgba(0,0,0,0.95)] overflow-visible"
        >
          <defs>
            {/* 18k Champagne Gold Gradients */}
            <linearGradient id="goldCaseGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F9F2DB" />
              <stop offset="20%" stopColor="#D4AF37" />
              <stop offset="45%" stopColor="#8C6D1F" />
              <stop offset="70%" stopColor="#EAD89C" />
              <stop offset="90%" stopColor="#C5A059" />
              <stop offset="100%" stopColor="#6E5212" />
            </linearGradient>

            <linearGradient id="roseGoldBridgeGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#D8A47F" />
              <stop offset="50%" stopColor="#BA7A55" />
              <stop offset="100%" stopColor="#884C2C" />
            </linearGradient>

            <linearGradient id="steelGearGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="40%" stopColor="#C0C3CC" />
              <stop offset="80%" stopColor="#6C7284" />
              <stop offset="100%" stopColor="#2D303B" />
            </linearGradient>

            <linearGradient id="brassGearGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFF2B2" />
              <stop offset="35%" stopColor="#D8B145" />
              <stop offset="70%" stopColor="#A88225" />
              <stop offset="100%" stopColor="#5E430B" />
            </linearGradient>

            <radialGradient id="rubyGleam" cx="35%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#FF6B8B" />
              <stop offset="40%" stopColor="#E11D48" />
              <stop offset="85%" stopColor="#881337" />
              <stop offset="100%" stopColor="#30030E" />
            </radialGradient>

            <radialGradient id="bluedScrew" cx="30%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#60A5FA" />
              <stop offset="45%" stopColor="#1E40AF" />
              <stop offset="85%" stopColor="#172554" />
              <stop offset="100%" stopColor="#080C1E" />
            </radialGradient>

            {/* Dial Depth Dark Obsidian Gradient */}
            <radialGradient id="obsidianDialBase" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#181B26" />
              <stop offset="60%" stopColor="#0D0E15" />
              <stop offset="90%" stopColor="#06070A" />
              <stop offset="100%" stopColor="#020204" />
            </radialGradient>

            {/* Sapphire Crystal Reflection Sweep */}
            <linearGradient id="crystalGlint" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="rgba(255,255,255,0.22)" />
              <stop offset="25%" stopColor="rgba(255,255,255,0.06)" />
              <stop offset="50%" stopColor="rgba(255,255,255,0)" />
              <stop offset="75%" stopColor="rgba(212,175,55,0.08)" />
              <stop offset="100%" stopColor="rgba(255,255,255,0.18)" />
            </linearGradient>

            {/* Geneva Stripes Pattern */}
            <pattern id="cotesDeGeneve" width="10" height="20" patternUnits="userSpaceOnUse">
              <rect width="5" height="20" fill="rgba(212,175,55,0.04)" />
              <rect x="5" width="5" height="20" fill="rgba(0,0,0,0.12)" />
            </pattern>
          </defs>

          {/* 1. OUTER CASE & LUGS */}
          {/* Top and Bottom Watch Lugs (18k Gold Solid Geometry) */}
          <path
            d="M170,55 L200,10 L300,10 L330,55 Z"
            fill="url(#goldCaseGrad)"
            stroke="#967330"
            strokeWidth="2"
          />
          <path
            d="M170,445 L200,490 L300,490 L330,445 Z"
            fill="url(#goldCaseGrad)"
            stroke="#967330"
            strokeWidth="2"
          />

          {/* Hand-stitched Alligator Strap Accents */}
          <rect x="205" y="0" width="90" height="45" rx="3" fill="#0A0B10" stroke="#252422" strokeWidth="1.5" />
          <line x1="210" y1="2" x2="210" y2="43" stroke="#D4AF37" strokeWidth="1" strokeDasharray="3,3" opacity="0.6" />
          <line x1="290" y1="2" x2="290" y2="43" stroke="#D4AF37" strokeWidth="1" strokeDasharray="3,3" opacity="0.6" />

          <rect x="205" y="455" width="90" height="45" rx="3" fill="#0A0B10" stroke="#252422" strokeWidth="1.5" />
          <line x1="210" y1="457" x2="210" y2="498" stroke="#D4AF37" strokeWidth="1" strokeDasharray="3,3" opacity="0.6" />
          <line x1="290" y1="457" x2="290" y2="498" stroke="#D4AF37" strokeWidth="1" strokeDasharray="3,3" opacity="0.6" />

          {/* Fluted Screw-Down Crown at 3 o'clock */}
          <g transform="translate(460, 235)">
            <rect x="0" y="0" width="16" height="30" rx="3" fill="url(#goldCaseGrad)" stroke="#7A5A17" strokeWidth="1" />
            <line x1="4" y1="2" x2="4" y2="28" stroke="#3D290A" strokeWidth="1" />
            <line x1="8" y1="2" x2="8" y2="28" stroke="#3D290A" strokeWidth="1" />
            <line x1="12" y1="2" x2="12" y2="28" stroke="#3D290A" strokeWidth="1" />
            <circle cx="16" cy="15" r="4" fill="url(#rubyGleam)" />
          </g>

          {/* 2. MAIN 18K GOLD WATCH CASE (42mm Proportions) */}
          <circle cx="250" cy="250" r="215" fill="url(#goldCaseGrad)" />
          <circle cx="250" cy="250" r="214" fill="none" stroke="#FFFFFF" strokeWidth="1.5" opacity="0.3" />
          <circle cx="250" cy="250" r="206" fill="#12131A" />

          {/* Coin-Edge Fluted Bezel Ring (60 Machined Flutes) */}
          <g stroke="url(#goldCaseGrad)" strokeWidth="3" opacity="0.9">
            {Array.from({ length: 60 }).map((_, i) => {
              const angle = (i * 6 * Math.PI) / 180;
              const x1 = 250 + 200 * Math.cos(angle);
              const y1 = 250 + 200 * Math.sin(angle);
              const x2 = 250 + 206 * Math.cos(angle);
              const y2 = 250 + 206 * Math.sin(angle);
              return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} />;
            })}
          </g>

          {/* Inner Polished Gold Bevel */}
          <circle cx="250" cy="250" r="198" fill="none" stroke="url(#goldCaseGrad)" strokeWidth="5" />
          <circle cx="250" cy="250" r="195" fill="none" stroke="#000000" strokeWidth="2" opacity="0.8" />

          {/* Rehaut (Inner Dial Ring with TMQC Serial Engraving) */}
          <circle cx="250" cy="250" r="193" fill="url(#obsidianDialBase)" stroke="#D4AF37" strokeWidth="0.8" />
          <text
            x="250"
            y="70"
            textAnchor="middle"
            fill="#D4AF37"
            fontSize="7"
            fontFamily="Space Mono, monospace"
            letterSpacing="3"
            opacity="0.8"
          >
            ★ TMQC GENÈVE CHRONOMÈTRE CERTIFIÉ • REF. 2026-001 ★
          </text>

          {/* 3. SKELETONIZED MOVEMENT BRIDGES & GEARS */}
          {/* Mainplate with Geneva Stripes */}
          <circle cx="250" cy="250" r="185" fill="url(#cotesDeGeneve)" opacity="0.25" />

          {/* Mainspring Barrel Gear (At 1 o'clock) - Slow rotation */}
          <g
            transform={`translate(315, 175) rotate(${isPlaying ? (secondDeg * 0.15) % 360 : 25})`}
            className="transition-transform duration-75"
          >
            <circle cx="0" cy="0" r="48" fill="url(#brassGearGrad)" stroke="#6C4E10" strokeWidth="1" />
            {/* Gear Teeth */}
            {Array.from({ length: 32 }).map((_, i) => (
              <rect
                key={i}
                x="-2.5"
                y="-51"
                width="5"
                height="6"
                rx="1"
                fill="url(#brassGearGrad)"
                transform={`rotate(${i * (360 / 32)})`}
              />
            ))}
            {/* Skeletonized cutouts */}
            <circle cx="0" cy="0" r="32" fill="#0A0B10" stroke="#A88225" strokeWidth="1" />
            <circle cx="0" cy="0" r="18" fill="url(#brassGearGrad)" />
            <circle cx="0" cy="0" r="6" fill="url(#bluedScrew)" />
          </g>

          {/* Center Transmission Wheel (At 9 o'clock) - Counter-clockwise rotation */}
          <g
            transform={`translate(180, 220) rotate(${isPlaying ? -(secondDeg * 0.6) % 360 : -45})`}
            className="transition-transform duration-75"
          >
            <circle cx="0" cy="0" r="40" fill="url(#steelGearGrad)" stroke="#393C47" strokeWidth="1" />
            {/* Gear Teeth */}
            {Array.from({ length: 28 }).map((_, i) => (
              <rect
                key={i}
                x="-2"
                y="-43"
                width="4"
                height="5"
                rx="1"
                fill="url(#steelGearGrad)"
                transform={`rotate(${i * (360 / 28)})`}
              />
            ))}
            {/* 5-Spoke Skeleton Hub */}
            {Array.from({ length: 5 }).map((_, i) => (
              <line
                key={i}
                x1="0"
                y1="0"
                x2="0"
                y2="-34"
                stroke="url(#steelGearGrad)"
                strokeWidth="4"
                transform={`rotate(${i * 72})`}
              />
            ))}
            <circle cx="0" cy="0" r="12" fill="#090A10" stroke="#7A8094" strokeWidth="1.5" />
            <circle cx="0" cy="0" r="5" fill="url(#rubyGleam)" />
          </g>

          {/* Third & Fourth Pinion Wheels (Intermediate Drive Train) */}
          <g
            transform={`translate(210, 310) rotate(${isPlaying ? (secondDeg * 1.5) % 360 : 70})`}
            className="transition-transform duration-75"
          >
            <circle cx="0" cy="0" r="32" fill="url(#brassGearGrad)" stroke="#7A5A17" strokeWidth="1" />
            {Array.from({ length: 24 }).map((_, i) => (
              <rect
                key={i}
                x="-1.5"
                y="-35"
                width="3"
                height="5"
                rx="0.8"
                fill="url(#brassGearGrad)"
                transform={`rotate(${i * 15})`}
              />
            ))}
            <circle cx="0" cy="0" r="9" fill="url(#bluedScrew)" />
          </g>

          {/* Angled Bridges with Polished Chamfers & Heat-Blued Screws */}
          <path
            d="M130,160 Q210,120 300,140 Q310,190 280,220 Q200,200 130,160 Z"
            fill="url(#roseGoldBridgeGrad)"
            stroke="#EAD89C"
            strokeWidth="1.2"
            filter="drop-shadow(0 4px 6px rgba(0,0,0,0.8))"
          />
          <circle cx="160" cy="155" r="4.5" fill="url(#bluedScrew)" />
          <circle cx="270" cy="180" r="4.5" fill="url(#bluedScrew)" />
          <circle cx="215" cy="165" r="5.5" fill="url(#rubyGleam)" stroke="#D4AF37" strokeWidth="1.2" />

          {/* 4. THE HIGH-COMPLICATION TOURBILLON CAGE & BALANCE WHEEL (At 6 o'clock) */}
          <g transform="translate(250, 320)">
            {/* Tourbillon Aperture (Circular Polished Opening) */}
            <circle cx="0" cy="0" r="56" fill="#040508" stroke="url(#goldCaseGrad)" strokeWidth="2" />
            <circle cx="0" cy="0" r="52" fill="none" stroke="#D4AF37" strokeWidth="0.8" strokeDasharray="3,3" opacity="0.6" />

            {/* Rotating Tourbillon Carriage (1-Minute Full Rotation) */}
            <g
              transform={`rotate(${isPlaying ? secondDeg : 0})`}
              className="transition-transform duration-75"
            >
              {/* 3-Spoke Polished Titanium Carriage Bridge */}
              {Array.from({ length: 3 }).map((_, i) => (
                <path
                  key={i}
                  d="M-4,0 L-2,-45 Q0,-48 2,-45 L4,0 Z"
                  fill="url(#steelGearGrad)"
                  stroke="#E8D28A"
                  strokeWidth="0.8"
                  transform={`rotate(${i * 120})`}
                />
              ))}

              {/* Escapement Escape Wheel with Ratchet Teeth */}
              <g
                transform={`translate(0, -18) rotate(${isPlaying ? (secondDeg * 8) % 360 : 30})`}
              >
                <circle cx="0" cy="0" r="14" fill="none" stroke="url(#brassGearGrad)" strokeWidth="1.5" />
                {Array.from({ length: 15 }).map((_, i) => (
                  <path
                    key={i}
                    d="M0,-14 L4,-18 L2,-13 Z"
                    fill="url(#brassGearGrad)"
                    transform={`rotate(${i * 24})`}
                  />
                ))}
                {/* Synthetic Ruby Pallet Jewel */}
                <rect x="-1" y="-3" width="2" height="6" rx="0.8" fill="url(#rubyGleam)" />
              </g>

              {/* Glucydur Balance Wheel with Weighted Gold Screws */}
              <g
                transform={`rotate(${
                  isPlaying
                    ? Math.sin((time.getTime() / 1000) * (28800 / 3600) * Math.PI) * 45
                    : 15
                })`}
                className="transition-transform duration-30"
              >
                <circle
                  cx="0"
                  cy="0"
                  r="38"
                  fill="none"
                  stroke="url(#goldCaseGrad)"
                  strokeWidth="2.5"
                />
                {/* 16 Golden Poising Screws on Rim */}
                {Array.from({ length: 16 }).map((_, i) => {
                  const angle = (i * 22.5 * Math.PI) / 180;
                  const x = 38 * Math.cos(angle);
                  const y = 38 * Math.sin(angle);
                  return (
                    <circle
                      key={i}
                      cx={x}
                      cy={y}
                      r="1.8"
                      fill="#F9F2DB"
                      stroke="#8C6D1F"
                      strokeWidth="0.6"
                    />
                  );
                })}

                {/* Blued Steel Breguet Overcoil Hairspring Spiral */}
                <path
                  d="M0,0 A4,4 0 0,1 4,4 A8,8 0 0,1 -8,0 A12,12 0 0,1 12,-4 A16,16 0 0,1 -16,8 A20,20 0 0,1 20,-10"
                  fill="none"
                  stroke="#3B82F6"
                  strokeWidth="1.2"
                  opacity="0.85"
                />
              </g>

              {/* Central Endstone Ruby Jewel with Gold Chaton */}
              <circle cx="0" cy="0" r="8" fill="url(#goldCaseGrad)" stroke="#4A3B0F" strokeWidth="0.8" />
              <circle cx="0" cy="0" r="5" fill="url(#rubyGleam)" />
              <circle cx="1.5" cy="-1.5" r="1.5" fill="#FFFFFF" opacity="0.7" />
            </g>

            {/* Tourbillon Bridge Bar (Static Horizontal Anchor) */}
            <path
              d="M-52,-2 Q0,-8 52,-2 L52,2 Q0,8 -52,2 Z"
              fill="url(#goldCaseGrad)"
              stroke="#684D16"
              strokeWidth="0.8"
              filter="drop-shadow(0 2px 4px rgba(0,0,0,0.7))"
            />
            <circle cx="-42" cy="0" r="3" fill="url(#bluedScrew)" />
            <circle cx="42" cy="0" r="3" fill="url(#bluedScrew)" />
          </g>

          {/* 5. OPALINE SUNBURST CHAPTER RING & ROMAN NUMERALS */}
          <circle cx="250" cy="250" r="176" fill="none" stroke="url(#goldCaseGrad)" strokeWidth="1" />
          <circle cx="250" cy="250" r="142" fill="none" stroke="url(#goldCaseGrad)" strokeWidth="0.8" />

          {/* Minute Railway Track (60 Hash Marks) */}
          {Array.from({ length: 60 }).map((_, i) => {
            const isHour = i % 5 === 0;
            const angle = (i * 6 * Math.PI) / 180;
            const r1 = isHour ? 170 : 173;
            const r2 = 176;
            const x1 = 250 + r1 * Math.sin(angle);
            const y1 = 250 - r1 * Math.cos(angle);
            const x2 = 250 + r2 * Math.sin(angle);
            const y2 = 250 - r2 * Math.cos(angle);
            return (
              <line
                key={i}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke="#D4AF37"
                strokeWidth={isHour ? 2 : 1}
                opacity={isHour ? 0.95 : 0.6}
              />
            );
          })}

          {/* Crisp Cream & Gold Roman Numerals */}
          {[
            { num: 'XII', angle: 0 },
            { num: 'I', angle: 30 },
            { num: 'II', angle: 60 },
            { num: 'III', angle: 90 },
            { num: 'IV', angle: 120 },
            { num: 'V', angle: 150 },
            { num: 'VI', angle: 180 },
            { num: 'VII', angle: 210 },
            { num: 'VIII', angle: 240 },
            { num: 'IX', angle: 270 },
            { num: 'X', angle: 300 },
            { num: 'XI', angle: 330 },
          ].map(({ num, angle }) => {
            // Hide VI if tourbillon is open at 6 o'clock
            if (num === 'VI') return null;
            const rad = (angle * Math.PI) / 180;
            const r = 157;
            const x = 250 + r * Math.sin(rad);
            const y = 250 - r * Math.cos(rad) + 4;
            return (
              <text
                key={num}
                x={x}
                y={y}
                textAnchor="middle"
                fill="#FAF7EE"
                fontSize="12"
                fontWeight="600"
                fontFamily="Cinzel, Georgia, serif"
                letterSpacing="1"
                className="select-none"
                style={{
                  filter: 'drop-shadow(0 1px 3px rgba(0,0,0,0.9))',
                }}
              >
                {num}
              </text>
            );
          })}

          {/* Brand Inscription at 12 o'clock */}
          <g transform="translate(250, 115)">
            <text
              x="0"
              y="0"
              textAnchor="middle"
              fill="#FAF7EE"
              fontSize="10"
              fontWeight="700"
              fontFamily="Cinzel, Georgia, serif"
              letterSpacing="3"
            >
              TRUEMOTION
            </text>
            <text
              x="0"
              y="11"
              textAnchor="middle"
              fill="#D4AF37"
              fontSize="6.5"
              fontWeight="600"
              fontFamily="Space Mono, monospace"
              letterSpacing="2.5"
            >
              GENÈVE • TOURBILLON
            </text>
          </g>

          {/* 6. SKELETONIZED POLISHED 18K GOLD HANDS */}
          {/* Hour Hand (Faceted Dauphine Openwork) */}
          <g transform={`translate(250, 250) rotate(${hourDeg})`} filter="drop-shadow(0 4px 10px rgba(0,0,0,0.85))">
            <path
              d="M-5,15 L-3,-80 Q0,-95 3,-80 L5,15 Q0,20 -5,15 Z"
              fill="url(#goldCaseGrad)"
              stroke="#684D16"
              strokeWidth="0.8"
            />
            <circle cx="0" cy="-45" r="4" fill="#0D0E15" stroke="#D4AF37" strokeWidth="0.8" />
          </g>

          {/* Minute Hand (Elongated Faceted Dauphine) */}
          <g transform={`translate(250, 250) rotate(${minuteDeg})`} filter="drop-shadow(0 5px 12px rgba(0,0,0,0.9))">
            <path
              d="M-4,18 L-2.5,-130 Q0,-148 2.5,-130 L4,18 Q0,24 -4,18 Z"
              fill="url(#goldCaseGrad)"
              stroke="#684D16"
              strokeWidth="0.8"
            />
            <circle cx="0" cy="-80" r="4.5" fill="#0D0E15" stroke="#D4AF37" strokeWidth="0.8" />
          </g>

          {/* Continuous Blued-Steel Seconds Hand with Gold Counter-Weight */}
          <g transform={`translate(250, 250) rotate(${secondDeg})`} filter="drop-shadow(0 2px 6px rgba(0,0,0,0.9))">
            <line x1="0" y1="30" x2="0" y2="-160" stroke="#3B82F6" strokeWidth="1.2" />
            <circle cx="0" cy="22" r="4" fill="url(#goldCaseGrad)" />
            <polygon points="0,-165 -3,-155 3,-155" fill="#3B82F6" />
          </g>

          {/* Center Centerpiece Pivot Cap */}
          <circle cx="250" cy="250" r="9" fill="url(#goldCaseGrad)" stroke="#4A3B0F" strokeWidth="1" />
          <circle cx="250" cy="250" r="4" fill="url(#rubyGleam)" />
          <circle cx="251" cy="249" r="1.2" fill="#FFFFFF" opacity="0.8" />

          {/* 7. SAPPHIRE CRYSTAL DOME & SPECULAR STUDIO HIGHLIGHTS */}
          <circle
            cx="250"
            cy="250"
            r="196"
            fill="url(#crystalGlint)"
            pointerEvents="none"
            style={{
              transform: `rotate(${mousePos.x * 30}deg)`,
              transformOrigin: '250px 250px',
              transition: 'transform 0.15s ease-out',
            }}
          />

          {/* High-Arc Rim Reflection Curve */}
          <path
            d="M90,160 Q250,80 410,160"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="3"
            strokeLinecap="round"
            opacity="0.35"
            filter="blur(1px)"
            style={{
              transform: `translate(${mousePos.x * 12}px, ${mousePos.y * 12}px)`,
              transition: 'transform 0.1s ease-out',
            }}
          />
        </svg>

        {/* Polished Obsidian Mirror Reflection Beneath the Watch */}
        <div
          className="w-full h-24 overflow-hidden pointer-events-none -mt-10 opacity-35"
          style={{
            maskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.7) 0%, transparent 85%)',
            WebkitMaskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.7) 0%, transparent 85%)',
            transform: 'scaleY(-1) scaleX(0.96)',
            filter: 'blur(1.5px)',
          }}
        >
          <div className="w-[340px] sm:w-[420px] md:w-[480px] mx-auto opacity-70">
            <svg viewBox="0 0 500 200" className="w-full">
              <circle cx="250" cy="250" r="215" fill="url(#goldCaseGrad)" />
              <circle cx="250" cy="250" r="195" fill="none" stroke="url(#goldCaseGrad)" strokeWidth="4" />
            </svg>
          </div>
        </div>
      </div>

      {/* Floating Interactive Movement Control Dock */}
      <div className="mt-4 flex flex-wrap items-center justify-center gap-3 bg-[#0C0E15]/90 backdrop-blur-md px-5 py-2.5 rounded-full border border-[#D4AF37]/35 shadow-[0_10px_30px_rgba(0,0,0,0.8)] z-10 text-xs">
        {/* Play/Pause Movement Animation */}
        <button
          onClick={() => setIsPlaying(!isPlaying)}
          className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#18150D] hover:bg-[#251E0F] text-[#E8D28A] border border-[#D4AF37]/40 font-mono-code text-[11px] transition cursor-pointer"
          title={isPlaying ? 'Pause Gear Movement' : 'Resume Gear Movement'}
        >
          {isPlaying ? <Pause className="w-3 h-3 text-[#D4AF37]" /> : <Play className="w-3 h-3 text-[#D4AF37]" />}
          <span>{isPlaying ? 'Gears Active' : 'Suspended'}</span>
        </button>

        <span className="text-[#C5A059]/40">•</span>

        {/* Speed / Forensic Inspection Multiplier */}
        <button
          onClick={() => {
            const nextSpeed = speedMultiplier === 1 ? 2 : speedMultiplier === 2 ? 4 : 1;
            setSpeedMultiplier(nextSpeed);
          }}
          className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#141724] hover:bg-[#1E2336] text-[#D8D4CA] border border-[#C5A059]/25 font-mono-code text-[11px] transition cursor-pointer"
          title="Cycle gear animation speed"
        >
          <Zap className="w-3 h-3 text-[#D4AF37]" />
          <span>{speedMultiplier}x Forensic Cadence</span>
        </button>

        <span className="text-[#C5A059]/40">•</span>

        {/* Real-time Clock Sync Toggle */}
        <button
          onClick={() => setUseRealTime(!useRealTime)}
          className={`flex items-center gap-1.5 px-3 py-1 rounded-full font-mono-code text-[11px] border transition cursor-pointer ${
            useRealTime
              ? 'bg-[#18150D] text-[#D4AF37] border-[#D4AF37]/50'
              : 'bg-[#10121A] text-[#8C887B] border-[#2D334D]'
          }`}
        >
          <Compass className="w-3 h-3" />
          <span>{useRealTime ? 'Live Geneva Time' : 'Classical 10:10 Pose'}</span>
        </button>

        {onInspectWatch && (
          <>
            <span className="text-[#C5A059]/40">•</span>
            <button
              onClick={onInspectWatch}
              className="flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-gradient-to-r from-[#D4AF37] to-[#B89246] hover:brightness-110 text-black font-bold text-[11px] uppercase tracking-wider transition shadow-sm cursor-pointer"
            >
              <Eye className="w-3 h-3 text-black" />
              <span>Inspect Profile</span>
            </button>
          </>
        )}
      </div>

      {/* Horological Telemetry Micro-Pill */}
      <div className="mt-3 flex items-center gap-4 text-[10px] text-[#A69B82] font-mono-code tracking-widest uppercase">
        <span className="flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
          28,800 VPH (4 HZ)
        </span>
        <span className="text-[#C5A059]/30">/</span>
        <span>72-HR POWER RESERVE</span>
        <span className="text-[#C5A059]/30">/</span>
        <span>FLYING TOURBILLON</span>
      </div>
    </div>
  );
};
