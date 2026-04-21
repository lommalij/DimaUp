import React, { useRef, useState } from 'react';
import { PinConfig } from './PinCanvas';
import { Upload, Shuffle, Download, Palette, Type, Link as LinkIcon, Layers, Copy, Sparkles, Maximize2, Image as ImageIcon } from 'lucide-react';

interface ControlsProps {
  config: PinConfig;
  setConfig: React.Dispatch<React.SetStateAction<PinConfig>>;
  onExport: () => void;
  onRandomize: () => void;
  onImageUpload: (position: 'top' | 'bottom', file: File) => void;
  onExtractColor: () => void;
  onBatchGenerate: (titles: string[]) => void;
  isGeneratingBatch: boolean;
  onGenerateAITitle: () => void;
  isGeneratingAI: boolean;
  palette: string[];
  userApiKey: string;
  setUserApiKey: (key: string) => void;
  notification: { message: string; type: 'success' | 'error' } | null;
}

export const Controls: React.FC<ControlsProps> = ({
  config,
  setConfig,
  onExport,
  onRandomize,
  onImageUpload,
  onExtractColor,
  onBatchGenerate,
  isGeneratingBatch,
  onGenerateAITitle,
  isGeneratingAI,
  palette,
  userApiKey,
  setUserApiKey,
  notification,
}) => {
  const topInputRef = useRef<HTMLInputElement>(null);
  const bottomInputRef = useRef<HTMLInputElement>(null);
  const [isBatchMode, setIsBatchMode] = useState(false);
  const [batchTitles, setBatchTitles] = useState('');
  const [sizeMode, setSizeMode] = useState<'standard' | 'long' | 'square' | 'custom' | 'image'>('standard');
  const sizeImageInputRef = useRef<HTMLInputElement>(null);
  const [showApiKeyInput, setShowApiKeyInput] = useState(!userApiKey);

  const handleFileChange = (position: 'top' | 'bottom') => (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onImageUpload(position, file);
    }
  };

  const handleMatchImageSize = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const img = new Image();
      img.onload = () => {
        setConfig({
          ...config,
          width: img.width,
          height: img.height
        });
        setSizeMode('image');
      };
      img.src = URL.createObjectURL(file);
    }
  };

  const handleBatchSubmit = () => {
    const titles = batchTitles.split('\n').filter(t => t.trim().length > 0);
    if (titles.length > 0) {
      onBatchGenerate(titles);
    }
  };

  return (
    <div className="w-full lg:w-96 bg-zinc-900 border-l border-zinc-800 p-6 overflow-y-auto h-full flex flex-col gap-8">
      <div>
        <h2 className="text-2xl font-playfair font-bold text-white mb-2 flex items-center gap-2">
          <span className="text-red-600">Pin</span> DimaUp
        </h2>
        <p className="text-zinc-400 text-sm font-montserrat">Design viral pins by <span className="text-red-500 font-bold">akwa</span></p>
      </div>

      {/* Size Selection Section */}
      <section className="space-y-4">
        <h3 className="text-sm font-montserrat font-semibold text-zinc-300 uppercase tracking-wider flex items-center gap-2">
          <Maximize2 size={16} className="text-red-500" /> Canvas Size
        </h3>
        <div className="flex flex-col gap-2">
          <button
            onClick={() => {
              setSizeMode('standard');
              setConfig({ ...config, width: 1000, height: 1500 });
            }}
            className={`w-full px-4 py-3 rounded-xl text-sm font-montserrat font-bold transition-all flex items-center gap-3 ${
              sizeMode === 'standard' ? 'bg-red-600 text-white shadow-lg shadow-red-900/40' : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700'
            }`}
          >
            <div className={`w-4 h-6 rounded-sm border-2 flex-shrink-0 ${sizeMode === 'standard' ? 'border-white' : 'border-zinc-500'}`} />
            <div className="flex flex-col items-start flex-1">
              <span className="leading-tight">Portrait (2:3)</span>
              <span className="text-[10px] font-normal opacity-70">Best for Pinterest</span>
            </div>
            <span className="text-[10px] opacity-70">1000x1500</span>
          </button>
          
          <div className="grid grid-cols-3 gap-2 mt-1">
            {[
              { w: 500, h: 972 },
              { w: 600, h: 1164 },
              { w: 800, h: 1555 }
            ].map((size) => (
              <button
                key={`${size.w}x${size.h}`}
                onClick={() => {
                  setSizeMode('custom');
                  setConfig({ ...config, width: size.w, height: size.h });
                }}
                className={`px-2 py-2.5 rounded-lg text-[11px] font-montserrat font-bold transition-all border ${
                  config.width === size.w && config.height === size.h
                    ? 'bg-red-600 text-white border-red-500 shadow-lg shadow-red-900/40'
                    : 'bg-zinc-800 text-zinc-400 border-zinc-700 hover:bg-zinc-700 hover:text-zinc-200'
                }`}
              >
                {size.w}x{size.h}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => setSizeMode('custom')}
              className={`px-3 py-2 rounded-lg text-xs font-montserrat transition-all ${
                sizeMode === 'custom' ? 'bg-red-600 text-white shadow-lg shadow-red-900/20' : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700'
              }`}
            >
              Custom
            </button>
            <button
              onClick={() => sizeImageInputRef.current?.click()}
              className={`px-3 py-2 rounded-lg text-xs font-montserrat transition-all flex items-center justify-center gap-2 ${
                sizeMode === 'image' ? 'bg-red-600 text-white shadow-lg shadow-red-900/20' : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700'
              }`}
            >
              <div className={`w-3 h-3 rounded-sm border flex-shrink-0 ${sizeMode === 'image' ? 'border-white' : 'border-zinc-500'}`} />
              Match Image
            </button>
          </div>
          
          <input
            type="file"
            ref={sizeImageInputRef}
            onChange={handleMatchImageSize}
            accept="image/*"
            className="hidden"
          />
        </div>

        {sizeMode === 'custom' && (
          <div className="grid grid-cols-2 gap-3 mt-3 animate-in fade-in slide-in-from-top-2 duration-300">
            <div>
              <label className="block text-[10px] uppercase text-zinc-500 mb-1">Width</label>
              <input
                type="number"
                value={config.width}
                onChange={(e) => setConfig({ ...config, width: parseInt(e.target.value) || 1000 })}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-red-500"
              />
            </div>
            <div>
              <label className="block text-[10px] uppercase text-zinc-500 mb-1">Height</label>
              <input
                type="number"
                value={config.height}
                onChange={(e) => setConfig({ ...config, height: parseInt(e.target.value) || 1500 })}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-red-500"
              />
            </div>
          </div>
        )}
      </section>

      {/* Images Section */}
      <section className="space-y-4">
        <h3 className="text-sm font-montserrat font-semibold text-zinc-300 uppercase tracking-wider flex items-center gap-2">
          <Layers size={16} className="text-red-500" /> Images
        </h3>
        <div className="grid grid-cols-2 gap-4">
          <button
            onClick={() => topInputRef.current?.click()}
            className="flex flex-col items-center justify-center gap-2 p-4 rounded-xl border-2 border-dashed border-zinc-700 hover:border-zinc-500 hover:bg-zinc-800 transition-colors"
          >
            <Upload size={20} className="text-zinc-400" />
            <span className="text-xs font-montserrat text-zinc-400">Top Image</span>
          </button>
          <input type="file" ref={topInputRef} className="hidden" accept="image/*" onChange={handleFileChange('top')} />

          <button
            onClick={() => bottomInputRef.current?.click()}
            className="flex flex-col items-center justify-center gap-2 p-4 rounded-xl border-2 border-dashed border-zinc-700 hover:border-zinc-500 hover:bg-zinc-800 transition-colors"
          >
            <Upload size={20} className="text-zinc-400" />
            <span className="text-xs font-montserrat text-zinc-400">Bottom Image</span>
          </button>
          <input type="file" ref={bottomInputRef} className="hidden" accept="image/*" onChange={handleFileChange('bottom')} />
        </div>
      </section>

      {/* Text Content Section */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-montserrat font-semibold text-zinc-300 uppercase tracking-wider flex items-center gap-2">
            <Type size={16} className="text-red-500" /> Content
          </h3>
          <button
            onClick={() => setIsBatchMode(!isBatchMode)}
            className={`text-xs px-2 py-1 rounded transition-colors ${isBatchMode ? 'bg-red-600 text-white' : 'text-zinc-400 hover:text-white'}`}
          >
            Batch Mode
          </button>
        </div>
        
        <div className="space-y-3">
          {isBatchMode ? (
            <div>
              <label className="block text-xs font-montserrat text-zinc-400 mb-1">Batch Titles (One per line)</label>
              <textarea
                value={batchTitles}
                onChange={(e) => setBatchTitles(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-red-500 font-playfair resize-none"
                rows={5}
                placeholder="10 MINUTE PASTA&#10;EASY DINNER&#10;QUICK MEALS"
              />
            </div>
          ) : (
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="block text-xs font-montserrat text-zinc-400">Main Hook Title</label>
                <button 
                  onClick={onGenerateAITitle} 
                  disabled={isGeneratingAI}
                  className="text-[10px] bg-red-600 hover:bg-red-500 text-white px-2 py-0.5 rounded flex items-center gap-1 transition-colors disabled:opacity-50 shadow-lg shadow-red-900/20"
                >
                  <Sparkles size={10} /> {isGeneratingAI ? 'Generating...' : 'AI Generate'}
                </button>
              </div>
              <textarea
                value={config.hookTitle}
                onChange={(e) => setConfig({ ...config, hookTitle: e.target.value })}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-red-500 font-playfair resize-none"
                rows={3}
                placeholder="10 MINUTE PASTA"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-montserrat text-zinc-400 mb-1">Sub-headline</label>
            <input
              type="text"
              value={config.subHeadline}
              onChange={(e) => setConfig({ ...config, subHeadline: e.target.value })}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-red-500 font-montserrat"
              placeholder="Quick & Delicious"
            />
          </div>

          <div>
            <label className="block text-xs font-montserrat text-zinc-400 mb-1">Website URL</label>
            <div className="relative">
              <LinkIcon size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
              <input
                type="text"
                value={config.websiteUrl}
                onChange={(e) => setConfig({ ...config, websiteUrl: e.target.value })}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg pl-9 pr-3 py-2 text-sm text-white focus:outline-none focus:border-red-500 font-montserrat"
                placeholder="yourfoodsite.com"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Styling Section */}
      <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-montserrat font-semibold text-zinc-300 uppercase tracking-wider flex items-center gap-2">
              <Palette size={16} className="text-red-500" /> Styling
            </h3>
            <button
              onClick={onExtractColor}
              className="text-xs text-red-500 hover:text-red-400 transition-colors font-bold flex items-center gap-1"
            >
              <Sparkles size={12} /> Smart Extract
            </button>
          </div>

        <div className="space-y-4">
          <div>
            <label className="block text-xs font-montserrat text-zinc-400 mb-1">Font Family</label>
            <select
              value={config.fontFamily}
              onChange={(e) => setConfig({ ...config, fontFamily: e.target.value as any })}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-red-500"
            >
              <option value="bebas">Bebas Neue (Tall & Bold)</option>
              <option value="oswald">Oswald (Condensed)</option>
              <option value="playfair">Playfair Display (Elegant)</option>
              <option value="montserrat">Montserrat (Modern)</option>
              <option value="lora">Lora (Classic)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-montserrat text-zinc-400 mb-1">Card Style</label>
            <select
              value={config.cardStyle}
              onChange={(e) => setConfig({ ...config, cardStyle: e.target.value as any })}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-red-500"
            >
              <option value="solid">Solid (Classic)</option>
              <option value="glass">Glassmorphism (Blurred)</option>
              <option value="elegant">Elegant (Double Border)</option>
              <option value="bold">Bold (Thick Border)</option>
              <option value="minimal">Minimal (No Border)</option>
              <option value="brutalist">Brutalist (Hard Box)</option>
              <option value="magazine">Magazine (Left Border)</option>
              <option value="offset">Offset (Shadow Box)</option>
              <option value="neon">Neon (Cyberpunk)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-montserrat text-zinc-400 mb-1">Shadow Style</label>
            <select
              value={config.shadowStyle}
              onChange={(e) => setConfig({ ...config, shadowStyle: e.target.value as any })}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-red-500"
            >
              <option value="none">None</option>
              <option value="soft">Soft Glow</option>
              <option value="2xl">Deep Shadow (2xl)</option>
              <option value="hard">Hard Drop (Brutalist)</option>
              <option value="neon">Neon Glow</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-montserrat text-zinc-400 mb-2">Text Size: {config.baseFontSize}px</label>
            <input
              type="range"
              min="20"
              max="100"
              step="1"
              value={config.baseFontSize}
              onChange={(e) => setConfig({ ...config, baseFontSize: parseInt(e.target.value) })}
              className="w-full accent-red-600"
            />
          </div>

          <div>
            <label className="block text-xs font-montserrat text-zinc-400 mb-2">Card Padding (Height): {config.paddingY}px</label>
            <input
              type="range"
              min="10"
              max="100"
              step="1"
              value={config.paddingY}
              onChange={(e) => setConfig({ ...config, paddingY: parseInt(e.target.value) })}
              className="w-full accent-red-600"
            />
          </div>

          <div>
            <label className="block text-xs font-montserrat text-zinc-400 mb-2">Border Width: {config.borderWidth}px</label>
            <input
              type="range"
              min="0"
              max="20"
              step="1"
              value={config.borderWidth}
              onChange={(e) => setConfig({ ...config, borderWidth: parseInt(e.target.value) })}
              className="w-full accent-red-600"
            />
          </div>

          <div>
            <label className="block text-xs font-montserrat text-zinc-400 mb-2">Border Radius: {config.borderRadius}px</label>
            <input
              type="range"
              min="0"
              max="100"
              step="1"
              value={config.borderRadius}
              onChange={(e) => setConfig({ ...config, borderRadius: parseInt(e.target.value) })}
              className="w-full accent-red-600"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] uppercase font-montserrat text-zinc-500 mb-1">Overlay Color</label>
              <div className="flex gap-2 items-center">
                <input
                  type="color"
                  value={config.dominantColor}
                  onChange={(e) => setConfig({ ...config, dominantColor: e.target.value })}
                  className="w-8 h-8 rounded cursor-pointer bg-transparent border-0 p-0"
                />
                <span className="text-[10px] text-zinc-400 font-mono">{config.dominantColor}</span>
              </div>
            </div>

            <div>
              <label className="block text-[10px] uppercase font-montserrat text-zinc-500 mb-1">Border Color</label>
              <div className="flex gap-2 items-center">
                <input
                  type="color"
                  value={config.borderColor}
                  onChange={(e) => setConfig({ ...config, borderColor: e.target.value })}
                  className="w-8 h-8 rounded cursor-pointer bg-transparent border-0 p-0"
                />
                <span className="text-[10px] text-zinc-400 font-mono">{config.borderColor}</span>
              </div>
            </div>

            <div>
              <label className="block text-[10px] uppercase font-montserrat text-zinc-500 mb-1">Title Color</label>
              <div className="flex gap-2 items-center">
                <input
                  type="color"
                  value={config.titleColor}
                  onChange={(e) => setConfig({ ...config, titleColor: e.target.value })}
                  className="w-8 h-8 rounded cursor-pointer bg-transparent border-0 p-0"
                />
                <span className="text-[10px] text-zinc-400 font-mono">{config.titleColor}</span>
              </div>
            </div>

            <div>
              <label className="block text-[10px] uppercase font-montserrat text-zinc-500 mb-1">Sub Color</label>
              <div className="flex gap-2 items-center">
                <input
                  type="color"
                  value={config.subHeadlineColor}
                  onChange={(e) => setConfig({ ...config, subHeadlineColor: e.target.value })}
                  className="w-8 h-8 rounded cursor-pointer bg-transparent border-0 p-0"
                />
                <span className="text-[10px] text-zinc-400 font-mono">{config.subHeadlineColor}</span>
              </div>
            </div>
          </div>

          {palette && palette.length > 0 && (
            <div>
              <label className="block text-xs font-montserrat text-zinc-400 mb-2">Extracted Palette (Click to apply)</label>
              <div className="flex gap-2">
                {palette.map((color, idx) => (
                  <button
                    key={idx}
                    onClick={() => setConfig({ ...config, dominantColor: color })}
                    onContextMenu={(e) => {
                      e.preventDefault();
                      setConfig({ ...config, borderColor: color });
                    }}
                    className="w-8 h-8 rounded-full border border-zinc-700 hover:scale-110 transition-transform"
                    style={{ backgroundColor: color }}
                    title={`Left-click: Set Overlay\nRight-click: Set Border\n${color}`}
                  />
                ))}
              </div>
              <p className="text-[10px] text-zinc-500 mt-1">Left-click: Overlay | Right-click: Border</p>
            </div>
          )}

          <div>
            <label className="block text-xs font-montserrat text-zinc-400 mb-2">Overlay Opacity: {Math.round(config.overlayOpacity * 100)}%</label>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={config.overlayOpacity}
              onChange={(e) => setConfig({ ...config, overlayOpacity: parseFloat(e.target.value) })}
              className="w-full accent-red-600"
            />
          </div>
        </div>
      </section>

      {/* Actions */}
      <div className="mt-auto pt-6 space-y-3">
        <button
          onClick={onRandomize}
          disabled={isGeneratingBatch}
          className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-zinc-800 hover:bg-zinc-700 disabled:opacity-50 text-white font-montserrat font-medium transition-colors border border-zinc-700"
        >
          <Shuffle size={18} className="text-red-500" />
          Randomize Layout
        </button>
        
        {isBatchMode ? (
          <button
            onClick={handleBatchSubmit}
            disabled={isGeneratingBatch || !batchTitles.trim()}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white font-montserrat font-bold transition-colors shadow-lg shadow-red-900/20"
          >
            <Copy size={18} />
            {isGeneratingBatch ? 'Generating...' : 'Generate Batch'}
          </button>
        ) : (
          <button
            onClick={onExport}
            disabled={isGeneratingBatch}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white font-montserrat font-bold transition-colors shadow-lg shadow-red-900/20"
          >
            <Download size={18} />
            Download Pin
          </button>
        )}

        <div className="text-center pt-2">
          <p className="text-[10px] text-zinc-500 font-montserrat uppercase tracking-widest">
            Developed by <span className="text-red-500 font-bold">akwa</span>
          </p>
        </div>
      </div>

      {/* AI Settings Section */}
      <section className="space-y-4 pt-4 border-t border-zinc-800 relative">
        {notification && (
          <div className={`absolute -top-12 left-0 right-0 p-2 rounded-lg text-xs font-montserrat font-bold text-center animate-in fade-in slide-in-from-bottom-2 duration-300 ${
            notification.type === 'success' ? 'bg-green-600 text-white' : 'bg-red-600 text-white'
          }`}>
            {notification.message}
          </div>
        )}

        <h3 className="text-sm font-montserrat font-semibold text-zinc-300 uppercase tracking-wider flex items-center gap-2">
          <Sparkles size={16} className="text-red-500" /> AI Settings
        </h3>
        <div>
          <div className="flex justify-between items-center mb-2">
            <label className="block text-xs font-montserrat text-zinc-400">Gemini API Key</label>
            {userApiKey && (
              <button 
                onClick={() => setShowApiKeyInput(!showApiKeyInput)}
                className="text-[10px] text-zinc-500 hover:text-red-500 transition-colors uppercase font-bold"
              >
                {showApiKeyInput ? 'Hide' : 'Change Key'}
              </button>
            )}
          </div>

          {userApiKey && !showApiKeyInput ? (
            <div className="flex items-center gap-2 px-3 py-2 bg-green-900/20 border border-green-800/30 rounded-lg">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span className="text-xs text-green-400 font-mono">API Key Set & Verified</span>
            </div>
          ) : (
            <input
              type="password"
              value={userApiKey}
              onChange={(e) => setUserApiKey(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-red-500"
              placeholder="Paste your key here..."
            />
          )}

          <p className="text-[10px] text-zinc-500 mt-2 font-montserrat italic leading-relaxed">
            Personal key detected! You have 100% stable access to viral title generation.
          </p>
        </div>
      </section>
    </div>
  );
};
