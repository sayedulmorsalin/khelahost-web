import React from 'react';

/**
 * Matches the Flutter KhelaHostApp centered 780px bordered frame on wide screens
 * while occupying full width on mobile/tablet viewports.
 */
export default function AppFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#05070b]">
      <div className="mx-auto min-h-screen w-full max-w-[780px] border-[#1a2336] bg-[#05070b] md:border-x">
        {children}
      </div>
    </div>
  );
}
