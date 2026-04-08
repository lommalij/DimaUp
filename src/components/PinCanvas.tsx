import React, { useState, useEffect, useRef } from 'react';
import { cn } from '../lib/utils';
import { getContrastTextColor } from '../utils/colorPicker';

export interface PinConfig {
  topImage: string | null;
  bottomImage: string | null;
  hookTitle: string;
  subHeadline: string;
  websiteUrl: string;
  overlayPosition: 'center' | 'up' | 'down';
  dominantColor: string;
  isDarkColor: boolean;
  fontScale: number;
  overlayOpacity: number;
  scriptWord: string; // e.g., "Easy", "Homemade"
  cardStyle: 'solid' | 'glass' | 'elegant' | 'minimal' | 'bold' | 'brutalist' | 'magazine' | 'offset' | 'neon';
  fontFamily: 'playfair' | 'montserrat' | 'lora' | 'oswald' | 'bebas';
  baseFontSize: number;
  shadowStyle: 'none' | 'soft' | 'hard' | 'neon' | '2xl';
  borderWidth: number;
  borderColor: string;
  borderRadius: number;
  paddingY: number;
  titleColor: string;
  subHeadlineColor: string;
  width: number;
  height: number;
}

interface PinCanvasProps {
  config: PinConfig;
  elementId?: string;
}

export const PinCanvas: React.FC<PinCanvasProps> = ({ config, elementId = 'pin-canvas' }) => {
  const {
    topImage,
    bottomImage,
    hookTitle,
    subHeadline,
    websiteUrl,
    overlayPosition,
    dominantColor,
    isDarkColor,
    fontScale,
    overlayOpacity,
    scriptWord,
    cardStyle = 'solid',
    fontFamily = 'playfair',
    baseFontSize = 48,
    shadowStyle = '2xl',
    borderWidth = 2,
    borderColor = '#ffffff',
    borderRadius = 0,
    paddingY = 24,
    titleColor = '#ffffff',
    subHeadlineColor = '#e5e5e5',
    width = 1000,
    height = 1500,
  } = config;

  const textColor = getContrastTextColor(isDarkColor);
  
  const bannerRef = useRef<HTMLDivElement>(null);

  const positionClasses = {
    up: 'top-1/4 -translate-y-1/2',
    center: 'top-1/2 -translate-y-1/2',
    down: 'bottom-1/4 translate-y-1/2',
  };

  const fontClasses = {
    playfair: 'font-playfair',
    montserrat: 'font-montserrat',
    lora: 'font-lora',
    oswald: 'font-oswald',
    bebas: 'font-bebas tracking-wide',
  };

  const getCardStyle = () => {
    const baseBg = `${dominantColor}${Math.round(overlayOpacity * 255).toString(16).padStart(2, '0')}`;
    const isDark = isDarkColor;
    
    switch (cardStyle) {
      case 'glass':
        return {
          backgroundColor: `${dominantColor}${Math.round(overlayOpacity * 150).toString(16).padStart(2, '0')}`,
          backdropFilter: 'blur(16px)',
          border: `${borderWidth}px solid ${borderColor}`,
        };
      case 'elegant':
        return {
          backgroundColor: baseBg,
          borderTop: `${borderWidth === 0 ? 4 : borderWidth * 2}px double ${borderColor}`,
          borderBottom: `${borderWidth === 0 ? 4 : borderWidth * 2}px double ${borderColor}`,
          borderLeft: 'none',
          borderRight: 'none',
        };
      case 'magazine':
        return {
          backgroundColor: baseBg,
          borderLeft: `${borderWidth === 0 ? 8 : borderWidth * 3}px solid ${borderColor}`,
          borderRight: 'none',
          borderTop: 'none',
          borderBottom: 'none',
          textAlign: 'left' as const,
          paddingLeft: '32px',
        };
      case 'offset':
        return {
          backgroundColor: baseBg,
          border: `${borderWidth === 0 ? 2 : borderWidth}px solid ${borderColor}`,
          boxShadow: `8px 8px 0px ${borderColor}`,
        };
      case 'neon':
        return {
          backgroundColor: '#000000cc', // Dark bg for neon
          border: `${borderWidth === 0 ? 2 : borderWidth}px solid ${borderColor}`,
          boxShadow: `0 0 10px ${borderColor}, inset 0 0 10px ${borderColor}`,
          color: '#ffffff',
        };
      case 'minimal':
        return {
          backgroundColor: baseBg,
          border: 'none',
        };
      case 'brutalist':
        return {
          backgroundColor: baseBg,
          border: `${borderWidth === 0 ? 4 : borderWidth}px solid ${borderColor}`,
        };
      case 'bold':
        return {
          backgroundColor: baseBg,
          borderTop: `${borderWidth === 0 ? 8 : borderWidth * 3}px solid ${borderColor}`,
          borderBottom: `${borderWidth === 0 ? 8 : borderWidth * 3}px solid ${borderColor}`,
          borderLeft: 'none',
          borderRight: 'none',
        };
      case 'solid':
      default:
        return {
          backgroundColor: baseBg,
          borderTop: `${borderWidth}px solid ${borderColor}`,
          borderBottom: `${borderWidth}px solid ${borderColor}`,
          borderLeft: 'none',
          borderRight: 'none',
        };
    }
  };

  const getShadowStyle = () => {
    if (cardStyle === 'offset' || cardStyle === 'neon') return undefined; // Handled in card style
    switch(shadowStyle) {
      case 'none': return 'none';
      case 'soft': return '0 10px 40px -10px rgba(0,0,0,0.3)';
      case 'hard': return `8px 8px 0px ${borderColor}`;
      case 'neon': return `0 0 20px ${borderColor}, 0 0 40px ${borderColor}`;
      case '2xl':
      default: return '0 25px 50px -12px rgba(0,0,0,0.5)';
    }
  };

  return (
    <div
      id={elementId}
      className="relative bg-zinc-100 overflow-hidden shadow-2xl flex-shrink-0"
      style={{
        width: `${width}px`,
        height: `${height}px`,
        transformOrigin: 'top left',
      }}
    >
      {/* Top Image */}
      <div className="absolute top-0 left-0 w-full h-1/2 bg-zinc-200">
        {topImage ? (
          <img src={topImage} alt="Top" className="w-full h-full object-cover" crossOrigin="anonymous" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-zinc-400 font-montserrat text-xl">
            Top Image
          </div>
        )}
      </div>

      {/* Bottom Image */}
      <div className="absolute bottom-0 left-0 w-full h-1/2 bg-zinc-300">
        {bottomImage ? (
          <img src={bottomImage} alt="Bottom" className="w-full h-full object-cover" crossOrigin="anonymous" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-zinc-500 font-montserrat text-xl">
            Bottom Image
          </div>
        )}
      </div>

      {/* Overlay Card - Dynamic Height Banner */}
      <div
        ref={bannerRef}
        className={cn(
          "absolute left-0 w-full flex flex-col items-center justify-center text-center transition-all duration-300 min-h-[100px] h-auto",
          positionClasses[overlayPosition]
        )}
        style={{
          ...getCardStyle(),
          boxShadow: getShadowStyle(),
          borderRadius: `${borderRadius}px`,
          padding: `${paddingY}px 24px`,
          color: textColor,
        }}
      >
        {subHeadline && (
          <h2
            className="font-montserrat font-bold tracking-widest mb-2 uppercase"
            style={{ fontSize: `${Math.max(10, baseFontSize * 0.3)}px`, color: subHeadlineColor }}
          >
            {subHeadline}
          </h2>
        )}
        
        <h1
          className={cn(
            "font-black leading-none uppercase whitespace-pre-line",
            fontClasses[fontFamily],
            cardStyle === 'neon' ? '' : 'drop-shadow-md'
          )}
          style={{ 
            fontSize: `${baseFontSize}px`,
            color: titleColor,
            textShadow: cardStyle === 'neon' ? `0 0 10px ${borderColor}` : undefined
          }}
        >
          {hookTitle || 'YOUR HOOK TITLE HERE'}
        </h1>
      </div>

      {/* Website URL Branding */}
      {websiteUrl && (
        <div className="absolute bottom-4 left-0 w-full flex justify-center">
          <div className="bg-black/70 text-white px-4 py-1.5 rounded font-montserrat font-semibold tracking-widest uppercase text-[11px] shadow-md">
            {websiteUrl}
          </div>
        </div>
      )}
    </div>
  );
};
