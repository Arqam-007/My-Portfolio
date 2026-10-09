import React, { useState, useRef, useEffect } from 'react';
import {
  Upload,
  Crop,
  RotateCw,
  RotateCcw,
  ZoomIn,
  ZoomOut,
  Move,
  CheckCircle2,
  RefreshCw,
  Image as ImageIcon,
  Sparkles,
  Link as LinkIcon,
  Eye,
  Sliders,
  Check
} from 'lucide-react';
import { api } from '../../services/api.ts';
import { SiteSettings } from '../../types/index.ts';

interface PortraitManagerProps {
  currentPortraitUrl?: string;
  onPortraitUpdated: (newUrl: string, updatedSettings?: SiteSettings) => void;
}

export const PortraitManager: React.FC<PortraitManagerProps> = ({
  currentPortraitUrl = '/assets/arqam-butt-portrait.png',
  onPortraitUpdated
}) => {
  // Source image state (data URL or uploaded image)
  const [sourceImage, setSourceImage] = useState<string | null>(null);
  const [previewMode, setPreviewMode] = useState<'hero' | 'circle' | 'square'>('hero');
  const [aspectRatio, setAspectRatio] = useState<'4:5' | '1:1'>('4:5');

  // Interactive crop & transformation adjustments
  const [zoom, setZoom] = useState<number>(1);
  const [panX, setPanX] = useState<number>(0);
  const [panY, setPanY] = useState<number>(0);
  const [rotation, setRotation] = useState<number>(0);

  // Direct URL input state
  const [urlInput, setUrlInput] = useState<string>('');
  const [showUrlInput, setShowUrlInput] = useState<boolean>(false);

  // Processing & status
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Canvas refs
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const imageElementRef = useRef<HTMLImageElement | null>(null);

  // Load image element when sourceImage changes
  useEffect(() => {
    if (!sourceImage) return;

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      imageElementRef.current = img;
      renderCanvas();
    };
    img.onerror = () => {
      setErrorMessage('Failed to load image. Please try a different image file.');
    };
    img.src = sourceImage;
  }, [sourceImage]);

  // Re-render canvas when zoom, pan, rotation, or aspect ratio changes
  useEffect(() => {
    if (imageElementRef.current) {
      renderCanvas();
    }
  }, [zoom, panX, panY, rotation, aspectRatio]);

  const renderCanvas = () => {
    const canvas = canvasRef.current;
    const img = imageElementRef.current;
    if (!canvas || !img) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Target dimensions for high resolution
    const targetWidth = 800;
    const targetHeight = aspectRatio === '4:5' ? 1000 : 800;

    canvas.width = targetWidth;
    canvas.height = targetHeight;

    // Clear canvas
    ctx.clearRect(0, 0, targetWidth, targetHeight);

    ctx.save();

    // Move to center of canvas
    ctx.translate(targetWidth / 2, targetHeight / 2);

    // Apply rotation
    ctx.rotate((rotation * Math.PI) / 180);

    // Calculate base scale to fill target dimensions
    const baseScale = Math.max(targetWidth / img.width, targetHeight / img.height);
    const finalScale = baseScale * zoom;

    // Apply translation with pan
    const translateX = (panX / 100) * (targetWidth / 2);
    const translateY = (panY / 100) * (targetHeight / 2);

    ctx.drawImage(
      img,
      - (img.width * finalScale) / 2 + translateX,
      - (img.height * finalScale) / 2 + translateY,
      img.width * finalScale,
      img.height * finalScale
    );

    ctx.restore();
  };

  const handleFileSelect = (file: File) => {
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!file.type.startsWith('image/')) {
      setErrorMessage('Please choose a valid image file (PNG, JPG, or WEBP).');
      return;
    }

    if (file.size > 20 * 1024 * 1024) {
      setErrorMessage('Image size is too large (max 20MB).');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      if (typeof e.target?.result === 'string') {
        setSourceImage(e.target.result);
        setZoom(1);
        setPanX(0);
        setPanY(0);
        setRotation(0);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleApplyCroppedImage = async () => {
    const canvas = canvasRef.current;
    if (!canvas) {
      setErrorMessage('No image ready to crop and save.');
      return;
    }

    try {
      setIsProcessing(true);
      setErrorMessage(null);
      setSuccessMessage(null);

      // Export high-quality image data URL
      const dataUrl = canvas.toDataURL('image/png', 0.95);

      // Call API upload endpoint
      const response = await api.uploadPortrait(dataUrl);

      onPortraitUpdated(response.portraitUrl, response.settings);
      setSuccessMessage('Portrait successfully updated across the entire website!');
      setSourceImage(null); // Return to preview mode

      setTimeout(() => {
        setSuccessMessage(null);
      }, 5000);
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to save cropped portrait.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleApplyUrl = async () => {
    if (!urlInput.trim()) return;

    try {
      setIsProcessing(true);
      setErrorMessage(null);
      setSuccessMessage(null);

      const response = await api.uploadPortrait(urlInput.trim());
      onPortraitUpdated(response.portraitUrl, response.settings);
      setSuccessMessage('Portrait URL updated and live across the website!');
      setShowUrlInput(false);
      setUrlInput('');

      setTimeout(() => {
        setSuccessMessage(null);
      }, 5000);
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to apply image URL.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleResetToDefault = async () => {
    try {
      setIsProcessing(true);
      setErrorMessage(null);
      setSuccessMessage(null);

      const defaultAsset = '/assets/arqam-butt-portrait.png';
      const response = await api.uploadPortrait(defaultAsset);
      onPortraitUpdated(defaultAsset, response.settings);
      setSuccessMessage('Restored official master portrait asset.');
      setSourceImage(null);

      setTimeout(() => {
        setSuccessMessage(null);
      }, 5000);
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to reset portrait.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="bg-[#0b0d13] border border-white/10 rounded-2xl p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
        <div>
          <div className="flex items-center gap-2 text-indigo-400 font-mono text-xs uppercase tracking-wider mb-1">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Profile & Portrait Studio</span>
          </div>
          <h2 className="text-lg font-bold font-display text-white">
            Official Engineer Portrait Management
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">
            Upload, crop, reposition, and replace the portrait photo displayed in the Hero, About ring, and metadata.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleResetToDefault}
            disabled={isProcessing}
            title="Restore default portrait photo asset"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-zinc-300 hover:text-white border border-white/10 text-xs font-mono transition-colors disabled:opacity-50"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Reset Default</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isProcessing}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs shadow-md transition-colors disabled:opacity-50"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Upload New Photo</span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/jpg"
            className="hidden"
            onChange={(e) => {
              if (e.target.files?.[0]) {
                handleFileSelect(e.target.files[0]);
              }
            }}
          />
        </div>
      </div>

      {/* Success Notification */}
      {successMessage && (
        <div className="p-3.5 rounded-xl bg-emerald-950/40 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2.5 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
          <span className="font-medium">{successMessage}</span>
        </div>
      )}

      {/* Error Notification */}
      {errorMessage && (
        <div className="p-3.5 rounded-xl bg-red-950/40 border border-red-500/30 text-red-300 text-xs flex items-center gap-2.5 animate-in fade-in">
          <span className="w-2 h-2 rounded-full bg-red-400 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* CROPPER / EDITOR ACTIVE STATE */}
      {sourceImage ? (
        <div className="space-y-6 bg-black/40 border border-indigo-500/30 rounded-2xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-white/10">
            <div className="flex items-center gap-2">
              <Crop className="w-4 h-4 text-indigo-400" />
              <span className="text-sm font-semibold text-white">Interactive Crop & Fit Studio</span>
            </div>

            {/* Aspect ratio buttons */}
            <div className="flex items-center gap-2 text-xs font-mono">
              <span className="text-zinc-400">Crop Aspect:</span>
              <button
                type="button"
                onClick={() => setAspectRatio('4:5')}
                className={`px-2.5 py-1 rounded-md border transition-colors ${
                  aspectRatio === '4:5'
                    ? 'bg-indigo-600 border-indigo-400 text-white'
                    : 'bg-white/5 border-white/10 text-zinc-300 hover:bg-white/10'
                }`}
              >
                4:5 (Hero Card)
              </button>
              <button
                type="button"
                onClick={() => setAspectRatio('1:1')}
                className={`px-2.5 py-1 rounded-md border transition-colors ${
                  aspectRatio === '1:1'
                    ? 'bg-indigo-600 border-indigo-400 text-white'
                    : 'bg-white/5 border-white/10 text-zinc-300 hover:bg-white/10'
                }`}
              >
                1:1 (Square Ring)
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Live Canvas Viewport */}
            <div className="lg:col-span-6 flex flex-col items-center justify-center">
              <div className="relative p-2 rounded-2xl bg-gradient-to-b from-white/10 to-transparent border border-white/15 shadow-2xl overflow-hidden max-w-[340px] w-full">
                <canvas
                  ref={canvasRef}
                  className="w-full h-auto rounded-xl object-cover bg-black shadow-inner block"
                />
                <div className="absolute inset-2 border border-dashed border-indigo-400/40 rounded-xl pointer-events-none" />
                <div className="absolute bottom-4 left-4 right-4 text-center">
                  <span className="px-2.5 py-1 rounded-full bg-black/80 backdrop-blur-md text-[10px] font-mono text-indigo-300 border border-white/10">
                    Live Crop Render Preview ({aspectRatio})
                  </span>
                </div>
              </div>
            </div>

            {/* Crop Controls & Sliders */}
            <div className="lg:col-span-6 space-y-5 text-xs font-mono">
              {/* Zoom control */}
              <div>
                <div className="flex justify-between text-zinc-300 mb-1.5">
                  <span className="flex items-center gap-1.5">
                    <ZoomIn className="w-3.5 h-3.5 text-indigo-400" />
                    <span>Zoom Scale:</span>
                  </span>
                  <span className="text-indigo-400">{zoom.toFixed(2)}x</span>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setZoom((z) => Math.max(0.5, z - 0.1))}
                    className="p-1 rounded bg-white/5 hover:bg-white/10 text-zinc-300"
                  >
                    <ZoomOut className="w-3.5 h-3.5" />
                  </button>
                  <input
                    type="range"
                    min="0.5"
                    max="2.5"
                    step="0.05"
                    value={zoom}
                    onChange={(e) => setZoom(parseFloat(e.target.value))}
                    className="flex-1 accent-indigo-500 cursor-pointer"
                  />
                  <button
                    type="button"
                    onClick={() => setZoom((z) => Math.min(2.5, z + 0.1))}
                    className="p-1 rounded bg-white/5 hover:bg-white/10 text-zinc-300"
                  >
                    <ZoomIn className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Horizontal Pan */}
              <div>
                <div className="flex justify-between text-zinc-300 mb-1.5">
                  <span className="flex items-center gap-1.5">
                    <Move className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Horizontal Position (Pan X):</span>
                  </span>
                  <span className="text-cyan-400">{panX}%</span>
                </div>
                <input
                  type="range"
                  min="-80"
                  max="80"
                  step="1"
                  value={panX}
                  onChange={(e) => setPanX(parseInt(e.target.value, 10))}
                  className="w-full accent-cyan-500 cursor-pointer"
                />
              </div>

              {/* Vertical Pan */}
              <div>
                <div className="flex justify-between text-zinc-300 mb-1.5">
                  <span className="flex items-center gap-1.5">
                    <Move className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Vertical Position (Pan Y):</span>
                  </span>
                  <span className="text-cyan-400">{panY}%</span>
                </div>
                <input
                  type="range"
                  min="-80"
                  max="80"
                  step="1"
                  value={panY}
                  onChange={(e) => setPanY(parseInt(e.target.value, 10))}
                  className="w-full accent-cyan-500 cursor-pointer"
                />
              </div>

              {/* Rotation */}
              <div>
                <div className="flex justify-between text-zinc-300 mb-1.5">
                  <span>Rotation Angle:</span>
                  <span className="text-indigo-400">{rotation}°</span>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setRotation((r) => (r - 90) % 360)}
                    className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-zinc-300 border border-white/10"
                    title="Rotate 90 degrees counter-clockwise"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                  <input
                    type="range"
                    min="-45"
                    max="45"
                    step="1"
                    value={rotation}
                    onChange={(e) => setRotation(parseInt(e.target.value, 10))}
                    className="flex-1 accent-indigo-500 cursor-pointer"
                  />
                  <button
                    type="button"
                    onClick={() => setRotation((r) => (r + 90) % 360)}
                    className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-zinc-300 border border-white/10"
                    title="Rotate 90 degrees clockwise"
                  >
                    <RotateCw className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Action buttons */}
              <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-end gap-3 font-sans">
                <button
                  type="button"
                  onClick={() => setSourceImage(null)}
                  disabled={isProcessing}
                  className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-300 text-xs font-medium transition-colors"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={handleApplyCroppedImage}
                  disabled={isProcessing}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs shadow-lg shadow-indigo-600/30 transition-all disabled:opacity-50"
                >
                  {isProcessing ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Saving & Applying...</span>
                    </>
                  ) : (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Save & Update Website Portrait</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* CURRENT PORTRAIT PRESENTATION & PREVIEW */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Active Portrait Display */}
          <div className="lg:col-span-5 flex flex-col items-center">
            {previewMode === 'hero' ? (
              <div className="relative w-[220px] aspect-[4/5] rounded-[24px] p-2 bg-gradient-to-b from-white/20 via-white/5 to-white/10 backdrop-blur-xl border border-white/20 shadow-2xl shadow-indigo-950/60 overflow-hidden">
                <div className="relative w-full h-full rounded-[18px] overflow-hidden bg-black">
                  <img
                    src={currentPortraitUrl}
                    alt="Active portrait"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-center"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent pointer-events-none" />
                  <div className="absolute bottom-2 left-2 right-2 text-center text-[10px] font-mono text-zinc-300 bg-black/60 backdrop-blur-sm rounded-lg py-1 border border-white/10">
                    Hero Presentation
                  </div>
                </div>
              </div>
            ) : previewMode === 'circle' ? (
              <div className="relative w-44 aspect-square rounded-full p-2 bg-gradient-to-b from-indigo-500/30 to-cyan-500/10 border border-white/20 shadow-xl overflow-hidden">
                <div className="w-full h-full rounded-full overflow-hidden bg-black">
                  <img
                    src={currentPortraitUrl}
                    alt="Active portrait"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-top"
                  />
                </div>
              </div>
            ) : (
              <div className="relative w-40 aspect-square rounded-2xl p-1.5 bg-white/10 border border-white/20 overflow-hidden shadow-xl">
                <img
                  src={currentPortraitUrl}
                  alt="Active portrait"
                  referrerPolicy="no-referrer"
                  className="w-full h-full rounded-xl object-cover"
                />
              </div>
            )}

            {/* Preview mode toggles */}
            <div className="flex items-center gap-1.5 mt-4 p-1 rounded-lg bg-white/5 border border-white/10 text-[11px] font-mono">
              <button
                type="button"
                onClick={() => setPreviewMode('hero')}
                className={`px-2.5 py-1 rounded-md transition-colors ${
                  previewMode === 'hero' ? 'bg-indigo-600 text-white font-medium' : 'text-zinc-400 hover:text-white'
                }`}
              >
                Hero Card (4:5)
              </button>
              <button
                type="button"
                onClick={() => setPreviewMode('circle')}
                className={`px-2.5 py-1 rounded-md transition-colors ${
                  previewMode === 'circle' ? 'bg-indigo-600 text-white font-medium' : 'text-zinc-400 hover:text-white'
                }`}
              >
                About Ring (1:1)
              </button>
              <button
                type="button"
                onClick={() => setPreviewMode('square')}
                className={`px-2.5 py-1 rounded-md transition-colors ${
                  previewMode === 'square' ? 'bg-indigo-600 text-white font-medium' : 'text-zinc-400 hover:text-white'
                }`}
              >
                Avatar
              </button>
            </div>
          </div>

          {/* Quick Actions & URL Input */}
          <div className="lg:col-span-7 space-y-4">
            <div className="p-4 rounded-xl bg-white/[0.02] border border-white/5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-zinc-200">Current Portrait Source</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  Active in Hero & About
                </span>
              </div>
              <p className="text-xs font-mono text-zinc-400 break-all bg-black/40 p-2.5 rounded-lg border border-white/5">
                {currentPortraitUrl}
              </p>
            </div>

            {/* Direct URL input option */}
            {showUrlInput ? (
              <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10 space-y-3">
                <label className="block text-xs font-mono text-zinc-300">
                  Paste Custom Image URL:
                </label>
                <div className="flex gap-2">
                  <input
                    type="url"
                    value={urlInput}
                    onChange={(e) => setUrlInput(e.target.value)}
                    placeholder="https://... or /assets/..."
                    className="flex-1 bg-black/50 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                  <button
                    type="button"
                    onClick={handleApplyUrl}
                    disabled={isProcessing || !urlInput.trim()}
                    className="px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium disabled:opacity-50"
                  >
                    Apply URL
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowUrlInput(false)}
                    className="px-2.5 py-1.5 rounded-lg bg-white/5 text-zinc-400 hover:text-white text-xs"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-md transition-colors"
                >
                  <Upload className="w-4 h-4" />
                  <span>Upload & Crop Image</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowUrlInput(true)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-200 border border-white/10 text-xs font-medium transition-colors"
                >
                  <LinkIcon className="w-3.5 h-3.5 text-zinc-400" />
                  <span>Set from Image URL</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
