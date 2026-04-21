import React, { useState, useEffect, useRef } from 'react';
import { PinCanvas, PinConfig } from './components/PinCanvas';
import { Controls } from './components/Controls';
import { exportPin } from './utils/exportHandler';
import { extractDominantColor, extractPalette, isDarkHex } from './utils/colorPicker';
import { GoogleGenAI } from '@google/genai';

export default function App() {
  const [config, setConfig] = useState<PinConfig>({
    topImage: null,
    bottomImage: null,
    hookTitle: 'MONGOLIAN GROUND\nBEEF NOODLES',
    subHeadline: 'Quick | Easy | Delicious',
    websiteUrl: 'YOURFOODSITE.COM',
    overlayPosition: 'center',
    dominantColor: '#ffffff',
    isDarkColor: false,
    fontScale: 1,
    overlayOpacity: 1,
    scriptWord: '',
    cardStyle: 'solid',
    fontFamily: 'bebas',
    baseFontSize: 48,
    shadowStyle: '2xl',
    borderWidth: 2,
    borderColor: '#ffffff',
    borderRadius: 0,
    paddingY: 24,
    titleColor: '#ffffff',
    subHeadlineColor: '#e5e5e5',
    width: 1000,
    height: 1500,
  });

  const [palette, setPalette] = useState<string[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [isGeneratingBatch, setIsGeneratingBatch] = useState(false);
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);
  const [userApiKey, setUserApiKey] = useState<string>(() => localStorage.getItem('dima_up_api_key') || '');
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  // Handle responsive scaling of the canvas preview
  useEffect(() => {
    const updateScale = () => {
      if (containerRef.current) {
        const containerWidth = containerRef.current.clientWidth;
        const containerHeight = containerRef.current.clientHeight;
        
        // Target dimensions of the canvas
        const targetWidth = config.width;
        const targetHeight = config.height;

        // Calculate scale to fit within container with some padding
        const padding = 40;
        const scaleX = (containerWidth - padding * 2) / targetWidth;
        const scaleY = (containerHeight - padding * 2) / targetHeight;
        
        setScale(Math.min(scaleX, scaleY, 1)); // Don't scale up beyond 1
      }
    };

    updateScale();
    window.addEventListener('resize', updateScale);
    return () => window.removeEventListener('resize', updateScale);
  }, [config.width, config.height]);

  useEffect(() => {
    localStorage.setItem('dima_up_api_key', userApiKey);
  }, [userApiKey]);

  const handleExport = () => {
    exportPin('pin-canvas', `pin-${Date.now()}.jpg`);
  };

  const handleRandomize = async () => {
    const styles: PinConfig['cardStyle'][] = ['solid', 'glass', 'elegant', 'minimal', 'bold', 'brutalist', 'magazine', 'offset', 'neon'];
    const fonts: PinConfig['fontFamily'][] = ['bebas', 'oswald', 'playfair', 'montserrat', 'lora'];
    const shadows: PinConfig['shadowStyle'][] = ['none', 'soft', 'hard', 'neon', '2xl'];

    let newDominantColor = config.dominantColor;
    let newBorderColor = config.borderColor;
    let newTitleColor = config.titleColor;
    let newSubHeadlineColor = config.subHeadlineColor;
    let newIsDark = config.isDarkColor;

    const imageUrl = config.topImage || config.bottomImage;
    if (imageUrl) {
      const extractedPalette = await extractPalette(imageUrl);
      if (extractedPalette && extractedPalette.length > 0) {
        // Smart color selection - pick the most vibrant ones
        newDominantColor = extractedPalette[0];
        newIsDark = isDarkHex(newDominantColor);
        newTitleColor = newIsDark ? '#ffffff' : '#111111';
        
        // Find a good accent color for border (second most vibrant)
        newBorderColor = extractedPalette[1] || newDominantColor;
          
        // Subheadline color
        newSubHeadlineColor = newIsDark ? '#e5e5e5' : '#333333';
        
        setPalette(extractedPalette);
      }
    }

    setConfig((prev) => ({
      ...prev,
      cardStyle: styles[Math.floor(Math.random() * styles.length)],
      fontFamily: fonts[Math.floor(Math.random() * fonts.length)],
      shadowStyle: shadows[Math.floor(Math.random() * shadows.length)],
      baseFontSize: Math.floor(Math.random() * 40) + 30, // 30 to 70
      borderWidth: Math.floor(Math.random() * 8), // 0 to 7
      borderRadius: Math.floor(Math.random() * 40), // 0 to 40
      paddingY: Math.floor(Math.random() * 40) + 16, // 16 to 56
      overlayOpacity: 0.7 + Math.random() * 0.3, // 0.7 to 1.0
      dominantColor: newDominantColor,
      borderColor: newBorderColor,
      titleColor: newTitleColor,
      subHeadlineColor: newSubHeadlineColor,
      isDarkColor: newIsDark,
    }));
  };

  const handleImageUpload = (position: 'top' | 'bottom', file: File) => {
    const url = URL.createObjectURL(file);
    setConfig((prev) => ({
      ...prev,
      [position === 'top' ? 'topImage' : 'bottomImage']: url,
    }));
  };

  const handleExtractColor = async () => {
    // Prefer top image, fallback to bottom image
    const imageUrl = config.topImage || config.bottomImage;
    if (imageUrl) {
      try {
        const extractedPalette = await extractPalette(imageUrl);
        const bestColor = extractedPalette[0] || '#ffffff';
        const isDark = isDarkHex(bestColor);
        
        const titleCol = isDark ? '#ffffff' : '#111111';
        
        setConfig((prev) => ({
          ...prev,
          dominantColor: bestColor,
          isDarkColor: isDark,
          borderColor: extractedPalette[1] || extractedPalette[0] || '#ffffff', 
          titleColor: titleCol,
          subHeadlineColor: isDark ? '#e5e5e5' : '#333333',
        }));
        setPalette(extractedPalette);
        setNotification({ message: 'Colors Extracted!', type: 'success' });
      } catch (err) {
        console.error("Extraction error", err);
        setNotification({ message: 'Failed to extract colors.', type: 'error' });
      }
    } else {
      setNotification({ message: 'Please upload an image first!', type: 'error' });
    }
  };

  const handleGenerateAITitle = async () => {
    setIsGeneratingAI(true);
    try {
      const apiKey = (userApiKey || process.env.GEMINI_API_KEY || '').trim();
      if (!apiKey) {
        setNotification({ message: 'Missing API Key. Please provide one in AI Settings.', type: 'error' });
        setIsGeneratingAI(false);
        return;
      }
      
      const ai = new GoogleGenAI({ apiKey });
      const prompt = `You are a Master Pinterest SEO Expert and a world-class copywriter. Your goal is to maximize click-through rates (CTR).
Take this input: "${config.hookTitle}".
Generate highly viral, mouth-watering, and irresistible Pinterest pin text.
1. "hookTitle": A punchy, short, UPPERCASE title (max 5 words). Remove boring words like "recipe". Make it highly clickable.
2. "subHeadline": A catchy, short sub-headline (max 4 words) that complements the title (e.g., "Ready in 10 Mins", "Secret Ingredient", "Insanely Good").

Return ONLY a valid JSON object with the keys "hookTitle" and "subHeadline". Do not include markdown formatting like \`\`\`json.`;
      
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
      });
      
      const responseText = response.text;
      
      if (responseText) {
        try {
          const cleanJson = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
          let data;
          try {
            data = JSON.parse(cleanJson);
          } catch (jsonErr) {
            // Attempt to extract JSON if there's surrounding text
            const jsonMatch = cleanJson.match(/\{.*\}/s);
            if (jsonMatch) {
              data = JSON.parse(jsonMatch[0]);
            } else {
              throw jsonErr;
            }
          }
          
          setConfig(prev => ({ 
            ...prev, 
            hookTitle: data.hookTitle || prev.hookTitle,
            subHeadline: data.subHeadline || prev.subHeadline
          }));
          
          setNotification({ message: 'AI Title Generated Successfully!', type: 'success' });
          
          // Also randomize the layout so it feels like a completely new pin
          await handleRandomize();
        } catch (e) {
          console.error("Failed to parse AI JSON response", e);
          // Fallback if JSON parsing fails - just use the raw text as title
          const fallbackTitle = responseText.split('\n')[0].trim().substring(0, 50);
          setConfig(prev => ({ ...prev, hookTitle: fallbackTitle }));
          setNotification({ message: 'AI Generated text but format was slightly off.', type: 'success' });
        }
      } else {
        throw new Error('AI returned an empty response. Check your API key or limit.');
      }
    } catch (error: any) {
      console.error("Error generating AI title:", error);
      const errorMsg = error?.message || 'Failed to generate AI title.';
      setNotification({ message: errorMsg.includes('401') ? 'Invalid API Key' : errorMsg, type: 'error' });
    } finally {
      setIsGeneratingAI(false);
    }
  };

  const handleBatchGenerate = async (titles: string[]) => {
    setIsGeneratingBatch(true);
    
    // Save current config to restore later
    const originalConfig = { ...config };
    
    for (let i = 0; i < titles.length; i++) {
      const title = titles[i];
      
      // Update config for this pin
      setConfig(prev => ({
        ...prev,
        hookTitle: title,
      }));
      
      await handleRandomize();
      
      // Wait for React to render the new state
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Export the pin
      await exportPin('pin-canvas', `pin-batch-${i + 1}-${Date.now()}.jpg`);
      
      // Small delay between exports
      await new Promise(resolve => setTimeout(resolve, 300));
    }
    
    // Restore original config
    setConfig(originalConfig);
    setIsGeneratingBatch(false);
  };

  return (
    <div className="flex flex-col lg:flex-row h-screen w-full bg-zinc-950 overflow-hidden">
      {/* Main Canvas Area */}
      <main 
        ref={containerRef}
        className="flex-1 relative flex items-center justify-center p-8 overflow-hidden bg-zinc-950/50"
      >
        {/* We wrap the canvas in a scaled container for preview */}
        <div 
          style={{ 
            width: config.width, 
            height: config.height, 
            transform: `scale(${scale})`,
            transformOrigin: 'center center'
          }}
          className="shadow-2xl rounded-xl overflow-hidden"
        >
          <PinCanvas config={config} />
        </div>
      </main>

      {/* Sidebar Controls */}
      <Controls
        config={config}
        setConfig={setConfig}
        onExport={handleExport}
        onRandomize={handleRandomize}
        onImageUpload={handleImageUpload}
        onExtractColor={handleExtractColor}
        onBatchGenerate={handleBatchGenerate}
        isGeneratingBatch={isGeneratingBatch}
        onGenerateAITitle={handleGenerateAITitle}
        isGeneratingAI={isGeneratingAI}
        palette={palette}
        userApiKey={userApiKey}
        setUserApiKey={setUserApiKey}
        notification={notification}
      />
    </div>
  );
}
