'use client';

import React, { useState } from 'react';
import { AppConstants } from '@/lib/constants';

interface GameIconProps {
  game: string;
  size?: number;
  radius?: number;
  showBorder?: boolean;
  className?: string;
}

export default function GameIcon({
  game,
  size = 28,
  radius = 8,
  showBorder = true,
  className = '',
}: GameIconProps) {
  const [failed, setFailed] = useState(false);
  const src = AppConstants.gameAssetIcons[game];

  const boxStyle: React.CSSProperties = {
    width: size,
    height: size,
    borderRadius: radius,
  };

  if (src && !failed) {
    return (
      <div
        className={`relative shrink-0 overflow-hidden bg-[#162032] ${
          showBorder ? 'border border-white/12 shadow-[0_1.5px_4px_rgba(0,0,0,0.3)]' : ''
        } ${className}`}
        style={boxStyle}
      >
        <img
          src={src}
          alt={game}
          width={size}
          height={size}
          onError={() => setFailed(true)}
          className="h-full w-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      className={`flex shrink-0 items-center justify-center bg-[#162032] ${
        showBorder ? 'border border-white/12' : ''
      } ${className}`}
      style={{ ...boxStyle, fontSize: size * 0.52 }}
    >
      {AppConstants.gameIcons[game] ?? '🎮'}
    </div>
  );
}
