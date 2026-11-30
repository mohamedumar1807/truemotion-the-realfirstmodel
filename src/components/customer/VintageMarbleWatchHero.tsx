import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, Compass, Sparkles, ZoomIn, Award, Shield, Eye, Flame, Sun, Lamp } from 'lucide-react';

interface VintageMarbleWatchHeroProps {
  lightingMode?: 'mayfair' | 'kensington' | 'atelier';
  onLightingChange?: (mode: 'mayfair' | 'kensington' | 'atelier') => void;
  onInspectDetails?: () => void;
}

export const VintageMarbleWatchHero: React.FC<VintageMarbleWatchHeroProps> = ({
  lightingMode = 'mayfair',
  onLightingChange,
  onInspectDetails,
}) => {
  const [isPlaying, setIsPlaying] = useState(true);
  const [time, setTime] = useState(() => new Date());
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [isZoomed, setIsZoomed] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Time ticker for mechanical movement sweep
  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      setTime(new Date());
    }, 50);
    return () => clearInterval(interval);
  }, [isPlaying]);

  // Handle subtle mouse tilt and specular lighting movement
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

  // Calculate realistic vintage watch hand angles
  const seconds = time.getSeconds() + time.getMilliseconds() / 1000;
  const minutes = time.getMinutes() + seconds / 60;
  const hours = (time.getHours() % 12) + minutes / 60;

  const secondDeg = seconds * 6;
  const minuteDeg = minutes * 6;
  const hourDeg = hours * 30;

  // Atmospheric lighting glow & warmth styles
  const getLightingStyles = () => {
    switch (lightingMode) {
      case 'kensington':
        // Soft golden candlelight glow
        return {
          glow: 'from-[#D49842]/20 via-[#B57C26]/8 to-transparent',
          sheen: 'rgba(235, 175, 80, 0.18)',
          marbleTone: '#0C1E17',
          lampLabel: 'Kensington Candlelight',
        };
      case 'atelier':
        // Direct focused bench lamplight
        return {
          glow: 'from-[#FFF2CC]/25 via-[#C9A050]/10 to-transparent',
          sheen: 'rgba(255, 245, 215, 0.25)',
          marbleTone: '#081812',
          lampLabel: 'St. Imier Atelier Lamplight',
        };
      case 'mayfair':
      default:
        // Warm chandelier & British racing green velvet ambiance
        return {
          glow: 'from-[#C9A050]/18 via-[#133828]/15 to-transparent',
          sheen: 'rgba(216, 178, 99, 0.15)',
          marbleTone: '#092119',
          lampLabel: 'Mayfair Library Chandelier',
        };
    }
  };

  const currentLighting = getLightingStyles();

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative flex flex-col items-center justify-center select-none py-6 px-2 w-full max-w-5xl mx-auto"
    >
      {/* Warm Ambient Overhead Light Cone */}
      <div
        className={`absolute -top-16 left-1/2 -translate-x-1/2 w-[650px] h-[350px] rounded-full bg-gradient-to-b ${currentLighting.glow} blur-[95px] pointer-events-none transition-all duration-1000`}
      />

      {/* Atmospheric Warm Lamp Flare tracking mouse */}
      <div
        className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[300px] h-[200px] bg-[#FAF1D6]/10 rounded-full blur-[60px] pointer-events-none transition-transform duration-300"
        style={{
          transform: `translate(calc(-50% + ${mousePos.x * 35}px), ${mousePos.y * 20}px)`,
        }}
      />

      {/* ========================================================================= */}
      {/* THE DARK MARBLE SLAB PRESENTATION SURFACE */}
      {/* ========================================================================= */}
      <div
        className="relative w-full max-w-3xl rounded-3xl p-6 sm:p-10 shadow-[0_35px_80px_rgba(0,0,0,0.95)] border border-[#C9A050]/30 overflow-hidden transition-all duration-500"
        style={{
          background: 'linear-gradient(145deg, #071711 0%, #0B241A 40%, #05140F 100%)',
          boxShadow:
            '0 30px 70px -15px rgba(0,0,0,0.95), inset 0 1px 2px rgba(216,178,99,0.35), inset 0 0 40px rgba(0,0,0,0.8)',
          transform: `perspective(1200px) rotateX(${mousePos.y * -3.5}deg) rotateY(${mousePos.x * 3.5}deg) scale(${
            isZoomed ? 1.05 : 1
          })`,
          transition: 'transform 0.25s ease-out',
        }}
      >
        {/* Dark Marble Texture & Veining (Nero Marquina / Dark Verde Alpi) */}
        <div className="absolute inset-0 pointer-events-none opacity-85">
          {/* Marble Specular Sheen Gradient */}
          <div
            className="absolute inset-0 bg-gradient-to-tr from-transparent via-[#C9A050]/5 to-[#FFF7E6]/10"
            style={{
              transform: `translate(${mousePos.x * 15}px, ${mousePos.y * 15}px)`,
              transition: 'transform 0.15s ease-out',
            }}
          />

          {/* Organic Calcite Marble Veins (Fine ivory cream & golden mineral lines) */}
          <svg className="w-full h-full absolute inset-0 opacity-40 mix-blend-screen" xmlns="http://www.w3.org/2000/svg">
            {/* Primary diagonal vein with feathered branches */}
            <path
              d="M-20,120 Q180,90 320,180 T680,140 Q850,220 950,280"
              fill="none"
              stroke="#F4EFE6"
              strokeWidth="1.2"
              opacity="0.6"
              filter="blur(0.5px)"
            />
            <path
              d="M180,90 Q240,40 310,20"
              fill="none"
              stroke="#F4EFE6"
              strokeWidth="0.8"
              opacity="0.4"
            />
            <path
              d="M320,180 Q390,260 450,330 T600,410"
              fill="none"
              stroke="#E8DFC8"
              strokeWidth="1"
              opacity="0.5"
            />
            {/* Warm antique brass mineral vein streaks */}
            <path
              d="M50,420 Q220,360 410,380 T790,290"
              fill="none"
              stroke="#C9A050"
              strokeWidth="1.5"
              opacity="0.35"
              filter="blur(0.8px)"
            />
            <path
              d="M410,380 Q480,440 560,490"
              fill="none"
              stroke="#C9A050"
              strokeWidth="0.9"
              opacity="0.3"
            />
            <path
              d="M100,20 Q280,110 490,95 T880,80"
              fill="none"
              stroke="#FFF8E7"
              strokeWidth="0.75"
              opacity="0.45"
            />
          </svg>

          {/* Polished Marble High-Gloss Reflection Sweep */}
          <div
            className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -skew-x-12 pointer-events-none"
            style={{
              transform: `translateX(${mousePos.x * 80}px)`,
              transition: 'transform 0.15s ease-out',
            }}
          />
        </div>

        {/* Marble Plaque Badge: Hand-Chiseled Royal Atelier Hallmarks */}
        <div className="relative z-10 flex items-center justify-between pb-4 border-b border-[#C9A050]/20 text-xs">
          <div className="flex items-center gap-2 text-[#C9A050]">
            <Shield className="w-4 h-4 text-[#C9A050]" />
            <span className="font-mono-code text-[10px] tracking-[0.22em] uppercase font-bold text-[#E8DFC8]">
              ARCHIVAL SPECIMEN N° 1888-MKV
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-[10px] font-serif italic text-[#C9A050] hidden sm:inline">
              Nero Marquina Marble Bench • Hand-Restored 1954 Calibre
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-[#05150F] border border-[#C9A050]/40 text-[#FAF7EE] text-[9px] font-mono-code uppercase tracking-wider">
              GENUINE PATINA
            </span>
          </div>
        </div>

        {/* ===================================================================== */}
        {/* CENTERPIECE: CLASSIC LEATHER-STRAP VINTAGE WATCH ON DARK MARBLE */}
        {/* ===================================================================== */}
        <div className="relative my-2 sm:my-4 flex items-center justify-center">
          {/* Marble Shadow Cast by the Watch & Leather Strap */}
          <div
            className="absolute w-[440px] h-[380px] rounded-full bg-black/80 blur-[28px] pointer-events-none"
            style={{
              transform: `translate(15px, 25px)`,
            }}
          />

          {/* Detailed SVG Illustration of Vintage Leather Watch on Marble */}
          <svg
            viewBox="0 0 600 520"
            className="w-full max-w-[520px] h-auto drop-shadow-[0_20px_45px_rgba(0,0,0,0.9)] overflow-visible relative z-20"
          >
            <defs>
              {/* Antique Brass & 18k Yellow Gold Case Gradients */}
              <linearGradient id="brassCaseGrad" x1="15%" y1="15%" x2="85%" y2="85%">
                <stop offset="0%" stopColor="#FFF4D0" />
                <stop offset="25%" stopColor="#E2C479" />
                <stop offset="50%" stopColor="#B88A36" />
                <stop offset="75%" stopColor="#EAD293" />
                <stop offset="90%" stopColor="#9E7326" />
                <stop offset="100%" stopColor="#6E4D12" />
              </linearGradient>

              {/* Bezel Step Bevel Lighting */}
              <linearGradient id="bezelStepGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FFE8A3" />
                <stop offset="40%" stopColor="#C9A050" />
                <stop offset="70%" stopColor="#87611A" />
                <stop offset="100%" stopColor="#FFE8A3" />
              </linearGradient>

              {/* Saddle Cognac / Cordovan Leather Strap Gradient */}
              <linearGradient id="cognacLeatherGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#4A2511" />
                <stop offset="15%" stopColor="#6E381A" />
                <stop offset="45%" stopColor="#8C4721" />
                <stop offset="75%" stopColor="#A45528" />
                <stop offset="90%" stopColor="#6E381A" />
                <stop offset="100%" stopColor="#3B1D0C" />
              </linearGradient>

              {/* Leather Pores & Grain Texture Pattern */}
              <pattern id="leatherGrain" width="8" height="8" patternUnits="userSpaceOnUse">
                <rect width="8" height="8" fill="none" />
                <circle cx="2" cy="2" r="0.6" fill="#3B1C0B" opacity="0.35" />
                <circle cx="6" cy="6" r="0.5" fill="#2E1508" opacity="0.4" />
                <circle cx="6" cy="2" r="0.4" fill="#A8572A" opacity="0.25" />
              </pattern>

              {/* Ivory Cream Sunburst Vintage Dial Texture */}
              <radialGradient id="ivoryDialBase" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FFFDF7" />
                <stop offset="65%" stopColor="#F8F3E6" />
                <stop offset="90%" stopColor="#EEE5D0" />
                <stop offset="100%" stopColor="#DFD2B7" />
              </radialGradient>

              {/* Sunk Subdial Gradient */}
              <radialGradient id="sunkSubdialGrad" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#F5EFE0" />
                <stop offset="70%" stopColor="#E7DCBF" />
                <stop offset="100%" stopColor="#D5C5A1" />
              </radialGradient>

              {/* Moonphase Dark Lapis Sky Gradient */}
              <linearGradient id="moonphaseSky" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#081024" />
                <stop offset="60%" stopColor="#0B1A3B" />
                <stop offset="100%" stopColor="#030814" />
              </linearGradient>

              {/* Blued Steel Vintage Hands Gradient */}
              <linearGradient id="bluedSteelHands" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#60A5FA" />
                <stop offset="40%" stopColor="#1E40AF" />
                <stop offset="80%" stopColor="#1E3A8A" />
                <stop offset="100%" stopColor="#0F172A" />
              </linearGradient>

              {/* Hesalite Domed Crystal Glare & Reflection */}
              <linearGradient id="crystalGleam" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="rgba(255,255,255,0.4)" />
                <stop offset="20%" stopColor="rgba(255,255,255,0.12)" />
                <stop offset="50%" stopColor="rgba(255,255,255,0)" />
                <stop offset="80%" stopColor="rgba(216,178,99,0.12)" />
                <stop offset="100%" stopColor="rgba(255,255,255,0.25)" />
              </linearGradient>

              {/* Marble Reflection Filter */}
              <filter id="marbleBlur" x="-10%" y="-10%" width="120%" height="120%">
                <feGaussianBlur stdDeviation="2" />
              </filter>
            </defs>

            {/* ------------------------------------------------------------- */}
            {/* 1. SOFT SPECULAR MARBLE REFLECTION OF THE WATCH UNDERNEATH    */}
            {/* ------------------------------------------------------------- */}
            <g opacity="0.22" filter="url(#marbleBlur)" transform="scale(1, -0.45) translate(0, -960)">
              {/* Reflected leather strap */}
              <rect x="250" y="20" width="100" height="200" rx="6" fill="#6E381A" />
              {/* Reflected watch case */}
              <circle cx="300" cy="270" r="160" fill="#B88A36" />
              <circle cx="300" cy="270" r="140" fill="#F8F3E6" />
            </g>

            {/* ------------------------------------------------------------- */}
            {/* 2. TOP & BOTTOM HAND-STITCHED COGNAC LEATHER STRAPS           */}
            {/* ------------------------------------------------------------- */}
            {/* Top Leather Strap (Flowing away on the dark marble) */}
            <g>
              {/* Strap leather body */}
              <path
                d="M246,125 L252,15 Q254,8 262,8 L338,8 Q346,8 348,15 L354,125 Z"
                fill="url(#cognacLeatherGrad)"
                stroke="#3B1C0B"
                strokeWidth="1.5"
              />
              <path
                d="M246,125 L252,15 Q254,8 262,8 L338,8 Q346,8 348,15 L354,125 Z"
                fill="url(#leatherGrain)"
              />

              {/* Hand-sewn ivory cream saddle stitches along both borders */}
              {Array.from({ length: 14 }).map((_, i) => (
                <g key={`top-stitch-${i}`}>
                  {/* Left stitch column */}
                  <line
                    x1="258"
                    y1={20 + i * 7.5}
                    x2="258"
                    y2={25 + i * 7.5}
                    stroke="#FDFBF7"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    opacity="0.85"
                  />
                  {/* Right stitch column */}
                  <line
                    x1="342"
                    y1={20 + i * 7.5}
                    x2="342"
                    y2={25 + i * 7.5}
                    stroke="#FDFBF7"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    opacity="0.85"
                  />
                </g>
              ))}

              {/* Vintage Antique Brass Tang Buckle at top end */}
              <g transform="translate(300, 10)">
                <rect x="-38" y="-4" width="76" height="12" rx="3" fill="url(#brassCaseGrad)" stroke="#684814" strokeWidth="1" />
                <rect x="-4" y="-7" width="8" height="16" rx="1.5" fill="url(#brassCaseGrad)" stroke="#4A340F" strokeWidth="0.8" />
                {/* Buckle pin */}
                <line x1="0" y1="-7" x2="0" y2="9" stroke="#38250A" strokeWidth="1.5" />
              </g>

              {/* Leather Keepers (Twin loops) */}
              <rect x="254" y="55" width="92" height="12" rx="2" fill="#542813" stroke="#2D150A" strokeWidth="1" />
              <rect x="253" y="75" width="94" height="12" rx="2" fill="#542813" stroke="#2D150A" strokeWidth="1" />
            </g>

            {/* Bottom Leather Strap (Tapered tail resting with natural curve) */}
            <g>
              {/* Strap body */}
              <path
                d="M246,415 L252,500 Q254,510 265,512 L300,518 L335,512 Q346,510 348,500 L354,415 Z"
                fill="url(#cognacLeatherGrad)"
                stroke="#3B1C0B"
                strokeWidth="1.5"
              />
              <path
                d="M246,415 L252,500 Q254,510 265,512 L300,518 L335,512 Q346,510 348,500 L354,415 Z"
                fill="url(#leatherGrain)"
              />

              {/* Saddle stitches on bottom strap */}
              {Array.from({ length: 12 }).map((_, i) => (
                <g key={`bot-stitch-${i}`}>
                  <line
                    x1="258"
                    y1={425 + i * 7}
                    x2="258"
                    y2={430 + i * 7}
                    stroke="#FDFBF7"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    opacity="0.85"
                  />
                  <line
                    x1="342"
                    y1={425 + i * 7}
                    x2="342"
                    y2={430 + i * 7}
                    stroke="#FDFBF7"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    opacity="0.85"
                  />
                </g>
              ))}

              {/* Buckle adjustment eyelet holes with embossed borders */}
              {[435, 455, 475, 495].map((yPos, i) => (
                <g key={`eyelet-${i}`}>
                  <circle cx="300" cy={yPos} r="3" fill="#1C0C04" />
                  <circle cx="300" cy={yPos} r="4" fill="none" stroke="#683416" strokeWidth="0.8" />
                </g>
              ))}
            </g>

            {/* ------------------------------------------------------------- */}
            {/* 3. VINTAGE WATCH CASE & HORN LUGS (38mm Classic Proportions)  */}
            {/* ------------------------------------------------------------- */}
            {/* Classical Sculpted Horn / Teardrop Lugs */}
            <path d="M210,180 L248,110 L262,130 L230,195 Z" fill="url(#brassCaseGrad)" stroke="#7A581C" strokeWidth="1" />
            <path d="M390,180 L352,110 L338,130 L370,195 Z" fill="url(#brassCaseGrad)" stroke="#7A581C" strokeWidth="1" />
            <path d="M210,360 L248,430 L262,410 L230,345 Z" fill="url(#brassCaseGrad)" stroke="#7A581C" strokeWidth="1" />
            <path d="M390,360 L352,430 L338,410 L370,345 Z" fill="url(#brassCaseGrad)" stroke="#7A581C" strokeWidth="1" />

            {/* Vintage Fluted Onion Winding Crown at 3 o'clock */}
            <g transform="translate(460, 255)">
              {/* Crown stem & grooved pumpkin body */}
              <rect x="0" y="5" width="6" height="20" fill="#7A581C" />
              <path
                d="M6,2 C18,-3 22,12 22,15 C22,18 18,33 6,28 Z"
                fill="url(#brassCaseGrad)"
                stroke="#5E4313"
                strokeWidth="1.2"
              />
              {/* Winding flutes */}
              <line x1="10" y1="2" x2="10" y2="28" stroke="#4A340D" strokeWidth="1" />
              <line x1="14" y1="3" x2="14" y2="27" stroke="#4A340D" strokeWidth="1" />
              <line x1="18" y1="6" x2="18" y2="24" stroke="#4A340D" strokeWidth="1" />
            </g>

            {/* Main Round 18k Yellow Gold / Antique Brass Case */}
            <circle cx="300" cy="270" r="162" fill="url(#brassCaseGrad)" stroke="#5A4011" strokeWidth="2" />
            {/* Outer Step-Bezel Rim */}
            <circle cx="300" cy="270" r="158" fill="none" stroke="#FFFFFF" strokeWidth="1.2" opacity="0.35" />
            <circle cx="300" cy="270" r="152" fill="url(#bezelStepGrad)" stroke="#4A340D" strokeWidth="1.5" />
            <circle cx="300" cy="270" r="145" fill="#2E200B" />

            {/* ------------------------------------------------------------- */}
            {/* 4. IVORY CREAM SUNBURST DIAL & RAILWAY MINUTE TRACK           */}
            {/* ------------------------------------------------------------- */}
            <circle cx="300" cy="270" r="142" fill="url(#ivoryDialBase)" stroke="#B3893B" strokeWidth="1" />

            {/* Subtle aged sunburst texture lines radiating from center */}
            <g opacity="0.08" stroke="#3D2908" strokeWidth="0.5">
              {Array.from({ length: 72 }).map((_, i) => {
                const angle = (i * 5 * Math.PI) / 180;
                return (
                  <line
                    key={`sunburst-${i}`}
                    x1="300"
                    y1="270"
                    x2={300 + 140 * Math.cos(angle)}
                    y2={270 + 140 * Math.sin(angle)}
                  />
                );
              })}
            </g>

            {/* Classical Railway Minute Track (Chemin de Fer) */}
            <circle cx="300" cy="270" r="134" fill="none" stroke="#523912" strokeWidth="0.8" opacity="0.85" />
            <circle cx="300" cy="270" r="126" fill="none" stroke="#523912" strokeWidth="0.8" opacity="0.85" />

            {/* 60 Minute Hash Ticks inside the Railway Track */}
            {Array.from({ length: 60 }).map((_, i) => {
              const isHour = i % 5 === 0;
              const angle = (i * 6 * Math.PI) / 180;
              const r1 = 126;
              const r2 = 134;
              const x1 = 300 + r1 * Math.sin(angle);
              const y1 = 270 - r1 * Math.cos(angle);
              const x2 = 300 + r2 * Math.sin(angle);
              const y2 = 270 - r2 * Math.cos(angle);
              return (
                <line
                  key={`track-tick-${i}`}
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke="#3D280A"
                  strokeWidth={isHour ? 2 : 0.8}
                  opacity={isHour ? 0.95 : 0.65}
                />
              );
            })}

            {/* Applied Antique Brass Dagger / Teardrop Indices */}
            {[
              { label: '1', angle: 30 },
              { label: '2', angle: 60 },
              { label: '3', angle: 90 },
              { label: '4', angle: 120 },
              { label: '5', angle: 150 },
              { label: '7', angle: 210 },
              { label: '8', angle: 240 },
              { label: '9', angle: 270 },
              { label: '10', angle: 300 },
              { label: '11', angle: 330 },
            ].map(({ label, angle }) => {
              const rad = (angle * Math.PI) / 180;
              const r = 114;
              const cx = 300 + r * Math.sin(rad);
              const cy = 270 - r * Math.cos(rad);
              return (
                <g key={label} transform={`translate(${cx}, ${cy}) rotate(${angle})`}>
                  {/* Faceted golden dagger marker */}
                  <polygon points="0,-12 -3.5,6 3.5,6" fill="url(#brassCaseGrad)" stroke="#5A4011" strokeWidth="0.6" />
                  <line x1="0" y1="-10" x2="0" y2="5" stroke="#FFFFFF" strokeWidth="0.6" opacity="0.6" />
                </g>
              );
            })}

            {/* Regal Roman Numerals at 12 o'clock */}
            <text
              x="300"
              y="180"
              textAnchor="middle"
              fill="#2E1E07"
              fontSize="24"
              fontWeight="700"
              fontFamily="Cinzel, Cormorant Garamond, serif"
              letterSpacing="2"
            >
              XII
            </text>

            {/* Vintage Inscriptions on Dial */}
            <g transform="translate(300, 205)">
              <text
                x="0"
                y="0"
                textAnchor="middle"
                fill="#2B1D08"
                fontSize="11"
                fontWeight="700"
                fontFamily="Cinzel, serif"
                letterSpacing="3"
              >
                TRUEMOTION
              </text>
              <text
                x="0"
                y="11"
                textAnchor="middle"
                fill="#73521D"
                fontSize="6.5"
                fontFamily="Cormorant Garamond, serif"
                fontStyle="italic"
                letterSpacing="1.8"
              >
                Chronomètre Ancienne • Genève
              </text>
            </g>

            {/* ------------------------------------------------------------- */}
            {/* 5. SUNK MOONPHASE & SMALL-SECONDS SUBDIAL AT 6 O'CLOCK        */}
            {/* ------------------------------------------------------------- */}
            <g transform="translate(300, 325)">
              {/* Sunk circular subdial aperture */}
              <circle cx="0" cy="0" r="38" fill="url(#sunkSubdialGrad)" stroke="#8A6726" strokeWidth="0.8" />
              <circle cx="0" cy="0" r="36" fill="none" stroke="#2E1E07" strokeWidth="0.5" strokeDasharray="1.5,1.5" />

              {/* Classical Moonphase Semicircular Window */}
              <path
                d="M-26,-4 Q0,-26 26,-4 Q18,18 0,18 Q-18,18 -26,-4 Z"
                fill="url(#moonphaseSky)"
                stroke="#C9A050"
                strokeWidth="0.8"
              />

              {/* 18k Gold Antique Moon Disc with Sleeping Face */}
              <circle cx="0" cy="0" r="10" fill="url(#brassCaseGrad)" stroke="#684814" strokeWidth="0.5" />
              <circle cx="-3" cy="-2" r="1" fill="#4A340D" />
              <path d="M-4,3 Q0,6 4,3" fill="none" stroke="#4A340D" strokeWidth="0.6" />

              {/* Gold Stars in Midnight Lapis Sky */}
              <circle cx="-16" cy="-10" r="1" fill="#FFE8A3" />
              <circle cx="-9" cy="-16" r="1.3" fill="#FFE8A3" />
              <circle cx="10" cy="-14" r="1.2" fill="#FFE8A3" />
              <circle cx="18" cy="-8" r="0.9" fill="#FFE8A3" />

              {/* Small-Seconds Rotating Hand (Real-time sweep) */}
              <g transform={`rotate(${isPlaying ? secondDeg : 45})`}>
                <line x1="0" y1="6" x2="0" y2="-28" stroke="#1E40AF" strokeWidth="1" strokeLinecap="round" />
                <circle cx="0" cy="0" r="2.5" fill="#C9A050" stroke="#0F172A" strokeWidth="0.6" />
              </g>

              <text
                x="0"
                y="30"
                textAnchor="middle"
                fill="#5E4316"
                fontSize="5.5"
                fontFamily="Space Mono, monospace"
                letterSpacing="1"
              >
                60 SECONDES
              </text>
            </g>

            {/* Dial Bottom Inscription: Fabriqué en Suisse 1954 */}
            <text
              x="300"
              y="382"
              textAnchor="middle"
              fill="#7A591F"
              fontSize="5"
              fontFamily="Space Mono, monospace"
              letterSpacing="2"
            >
              ★ FABRIQUÉ À GENÈVE • 1954 ★
            </text>

            {/* ------------------------------------------------------------- */}
            {/* 6. VINTAGE BLUED-STEEL FEUILLE (LEAF) HANDS & SECONDS HAND    */}
            {/* ------------------------------------------------------------- */}
            {/* Hour Hand (Classical Feuille shape with spine) */}
            <g transform={`translate(300, 270) rotate(${hourDeg})`} filter="drop-shadow(0 3px 5px rgba(0,0,0,0.5))">
              <path
                d="M-4,12 L-1.5,-45 Q-7,-65 0,-85 Q7,-65 1.5,-45 L4,12 Q0,16 -4,12 Z"
                fill="url(#bluedSteelHands)"
                stroke="#0F172A"
                strokeWidth="0.6"
              />
              <line x1="0" y1="-80" x2="0" y2="8" stroke="#93C5FD" strokeWidth="0.6" opacity="0.6" />
            </g>

            {/* Minute Hand (Elongated Feuille reaching Railway Track) */}
            <g transform={`translate(300, 270) rotate(${minuteDeg})`} filter="drop-shadow(0 4px 8px rgba(0,0,0,0.55))">
              <path
                d="M-3.5,14 L-1.2,-65 Q-5.5,-95 0,-128 Q5.5,-95 1.2,-65 L3.5,14 Q0,18 -3.5,14 Z"
                fill="url(#bluedSteelHands)"
                stroke="#0F172A"
                strokeWidth="0.6"
              />
              <line x1="0" y1="-122" x2="0" y2="10" stroke="#93C5FD" strokeWidth="0.6" opacity="0.6" />
            </g>

            {/* Needle Central Seconds Hand with Teardrop Counterweight */}
            <g transform={`translate(300, 270) rotate(${secondDeg})`} filter="drop-shadow(0 2px 4px rgba(0,0,0,0.4))">
              <line x1="0" y1="28" x2="0" y2="-133" stroke="#B88A36" strokeWidth="1" />
              {/* Teardrop counterweight */}
              <circle cx="0" cy="20" r="3.5" fill="url(#brassCaseGrad)" stroke="#5A4011" strokeWidth="0.5" />
              <polygon points="0,-136 -2.5,-128 2.5,-128" fill="#B88A36" />
            </g>

            {/* Central Pinion Brass Cap */}
            <circle cx="300" cy="270" r="7" fill="url(#brassCaseGrad)" stroke="#4A340D" strokeWidth="0.8" />
            <circle cx="300" cy="270" r="2.5" fill="#1C1405" />

            {/* ------------------------------------------------------------- */}
            {/* 7. DOMED HESALITE CRYSTAL GLINT & SPECULAR LIGHTING           */}
            {/* ------------------------------------------------------------- */}
            {/* Curved crystal rim reflection */}
            <circle
              cx="300"
              cy="270"
              r="144"
              fill="url(#crystalGleam)"
              pointerEvents="none"
              style={{
                transform: `rotate(${mousePos.x * 20}deg)`,
                transformOrigin: '300px 270px',
                transition: 'transform 0.1s ease-out',
              }}
            />

            {/* High-Arc Atmospheric Highlight Curve */}
            <path
              d="M190,195 Q300,140 410,195"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="2.5"
              strokeLinecap="round"
              opacity="0.45"
              filter="blur(0.8px)"
              style={{
                transform: `translate(${mousePos.x * 10}px, ${mousePos.y * 10}px)`,
                transition: 'transform 0.1s ease-out',
              }}
            />
          </svg>
        </div>

        {/* ========================================================================= */}
        {/* INTERACTIVE HERITAGE ATELIER DOCK                                         */}
        {/* ========================================================================= */}
        <div className="relative z-20 mt-4 pt-4 border-t border-[#C9A050]/20 flex flex-wrap items-center justify-between gap-4">
          {/* Atmospheric Lighting Preset Switcher */}
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono-code uppercase text-[#C9A050] font-bold flex items-center gap-1">
              <Lamp className="w-3.5 h-3.5 text-[#C9A050]" />
              Atmospheric Light:
            </span>
            <div className="flex items-center bg-[#05150F] p-1 rounded-xl border border-[#C9A050]/30 text-xs shadow-inner">
              <button
                onClick={() => onLightingChange?.('mayfair')}
                className={`px-3 py-1 rounded-lg text-[11px] font-mono-code transition cursor-pointer flex items-center gap-1.5 ${
                  lightingMode === 'mayfair'
                    ? 'bg-gradient-to-r from-[#C9A050] to-[#E2C479] text-[#0A140F] font-bold shadow-md'
                    : 'text-[#E8DFC8] hover:text-[#FAF7EE]'
                }`}
              >
                <Flame className="w-3 h-3" />
                <span>Mayfair Library</span>
              </button>
              <button
                onClick={() => onLightingChange?.('kensington')}
                className={`px-3 py-1 rounded-lg text-[11px] font-mono-code transition cursor-pointer flex items-center gap-1.5 ${
                  lightingMode === 'kensington'
                    ? 'bg-gradient-to-r from-[#C9A050] to-[#E2C479] text-[#0A140F] font-bold shadow-md'
                    : 'text-[#E8DFC8] hover:text-[#FAF7EE]'
                }`}
              >
                <Sparkles className="w-3 h-3" />
                <span>Kensington Dusk</span>
              </button>
              <button
                onClick={() => onLightingChange?.('atelier')}
                className={`px-3 py-1 rounded-lg text-[11px] font-mono-code transition cursor-pointer flex items-center gap-1.5 ${
                  lightingMode === 'atelier'
                    ? 'bg-gradient-to-r from-[#C9A050] to-[#E2C479] text-[#0A140F] font-bold shadow-md'
                    : 'text-[#E8DFC8] hover:text-[#FAF7EE]'
                }`}
              >
                <Sun className="w-3 h-3" />
                <span>Atelier Lamplight</span>
              </button>
            </div>
          </div>

          {/* Time & Dial Inspection Action Controls */}
          <div className="flex items-center gap-2">
            {/* Play/Pause Movement */}
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className="flex items-center gap-1 px-3 py-1 rounded-xl bg-[#081F15] hover:bg-[#0E2C1F] border border-[#C9A050]/40 text-[#FAF7EE] text-[11px] font-mono-code transition cursor-pointer"
              title={isPlaying ? 'Pause Calibre 1008 Balance' : 'Release Calibre 1008 Balance'}
            >
              {isPlaying ? <Pause className="w-3 h-3 text-[#C9A050]" /> : <Play className="w-3 h-3 text-[#C9A050]" />}
              <span>{isPlaying ? 'Movement Active' : 'Halted'}</span>
            </button>

            {/* Loupe / Zoom Dial Toggle */}
            <button
              onClick={() => setIsZoomed(!isZoomed)}
              className="flex items-center gap-1 px-3 py-1 rounded-xl bg-[#081F15] hover:bg-[#0E2C1F] border border-[#C9A050]/40 text-[#FAF7EE] text-[11px] font-mono-code transition cursor-pointer"
            >
              <ZoomIn className="w-3 h-3 text-[#C9A050]" />
              <span>{isZoomed ? 'Reset View' : 'Watchmaker Loupe'}</span>
            </button>

            {onInspectDetails && (
              <button
                onClick={onInspectDetails}
                className="flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-gradient-to-r from-[#C9A050] via-[#E2C479] to-[#B58735] hover:brightness-110 text-[#07150F] font-bold text-[11px] tracking-wider uppercase font-mono-code transition shadow-md cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5 text-[#07150F]" />
                <span>Archival Dossier</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Horological Bench Telemetry */}
      <div className="mt-4 flex flex-wrap items-center justify-center gap-5 text-[10px] text-[#C9A050] font-mono-code tracking-[0.2em] uppercase">
        <span className="flex items-center gap-1.5 text-[#FAF7EE]">
          <span className="w-2 h-2 rounded-full bg-[#C9A050] animate-pulse"></span>
          18K SOLID YELLOW GOLD (38MM)
        </span>
        <span className="text-[#C9A050]/40">•</span>
        <span className="text-[#E8DFC8]">TUSCAN BRIDLE SADDLE LEATHER</span>
        <span className="text-[#C9A050]/40">•</span>
        <span className="text-[#FAF7EE]">GENEVA ARCHIVAL EXTRACT INCLUDED</span>
      </div>
    </div>
  );
};
