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
  Link as LinkIcon,
  Check,
  AlertCircle
} from 'lucide-react';
import { api } from '../../services/api.ts';
import { SiteSettings } from '../../types/index.ts';

interface PortraitManagerProps {
  currentPortraitUrl?: string;
  onPortraitUpdated: (newUrl: string, updatedSettings?: SiteSettings) => void;
}

export const PortraitManager: React.FC<PortraitManagerProps> = ({
  currentPortraitUrl = '',
  onPortraitUpdated
}) => {
  const [sourceImage, setSourceImage] = useState<string | null>(null);
  const [previewMode, setPreviewMode] = useState<'hero' | 'circle' | 'square'>('hero');
  const [aspectRatio, setAspectRatio] = useState<'4:5' | '1:1'>('4:5');

  const [zoom, setZoom] = useState<number>(1);
  const [panX, setPanX] = useState<number>(0);
  const [panY, setPanY] = useState<number>(0);
  const [rotation, setRotation] = useState<number>(0);

  const [urlInput, setUrlInput] = useState<string>('');
  const [showUrlInput, setShowUrlInput] = useState<boolean>(false);

  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const imageElementRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    if (!sourceImage) return;

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      imageElementRef.current = img;
      renderCanvas();
    };
    img.onerror = () => {
      setErrorMessage('Failed to load image. Please try a different file.');
    };
    img.src = sourceImage;
  }, [sourceImage]);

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

    const targetWidth = 800;
    const targetHeight = aspectRatio === '4:5' ? 1000 : 800;

    canvas.width = targetWidth;
    canvas.height = targetHeight;

    ctx.clearRect(0, 0, targetWidth, targetHeight);
    ctx.save();
    ctx.translate(targetWidth / 2, targetHeight / 2);
    ctx.rotate((rotation * Math.PI) / 180);

    const baseScale = Math.max(targetWidth / img.width, targetHeight / img.height);
    const finalScale = baseScale * zoom;

    const translateX = (panX / 100) * (targetWidth / 2);
    const translateY = (panY / 100) * (targetHeight / 2);

    ctx.drawImage(
      img,
      -(img.width * finalScale) / 2 + translateX,
      -(img.height * finalScale) / 2 + translateY,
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
      setErrorMessage('Image size must be 20MB or smaller.');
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
    if (!canvas) return;

    try {
      setIsProcessing(true);
      setErrorMessage(null);
      setSuccessMessage(null);

      const dataUrl = canvas.toDataURL('image/png', 0.95);
      const response = await api.uploadPortrait(dataUrl);

      onPortraitUpdated(response.portraitUrl, response.settings);
      setSuccessMessage('Profile image updated on your portfolio.');
      setSourceImage(null);
      setTimeout(() => setSuccessMessage(null), 4000);
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to save cropped portrait.');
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
      setSuccessMessage('Profile image URL applied.');
      setShowUrlInput(false);
      setUrlInput('');
      setTimeout(() => setSuccessMessage(null), 4000);
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to apply image URL.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleUseFocusCard = async () => {
    try {
      setIsProcessing(true);
      setErrorMessage(null);
      setSuccessMessage(null);

      const response = await api.uploadPortrait('');
      onPortraitUpdated('', response.settings);
      setSuccessMessage('Cleared portrait. Hero now displays the QA Focus Card.');
      setSourceImage(null);
      setTimeout(() => setSuccessMessage(null), 4000);
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to clear portrait.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="editorial-card p-6 sm:p-7 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--border-subtle)]">
        <div>
          <span className="text-[11px] font-mono uppercase tracking-[0.14em] text-[var(--accent-primary)]">
            Hero Visual
          </span>
          <h2 className="text-lg font-display font-bold text-[var(--text-primary)] mt-0.5">
            Profile Image or QA Focus Card
          </h2>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            Upload and crop an optional portrait, or leave empty to showcase the editorial QA Focus Card.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleUseFocusCard}
            disabled={isProcessing}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[var(--border-line)] bg-[var(--bg-main)] hover:bg-[var(--bg-secondary)] text-xs font-medium text-[var(--text-primary)] transition-colors disabled:opacity-50"
          >
            <RefreshCw className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
            <span>Use QA Focus Card</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isProcessing}
            className="btn-lime inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs disabled:opacity-50"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Upload Photo</span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/jpg"
            className="hidden"
            onChange={(e) => {
              if (e.target.files?.[0]) handleFileSelect(e.target.files[0]);
              e.target.value = '';
            }}
          />
        </div>
      </div>

      {successMessage && (
        <div className="p-3 rounded-xl bg-[#C8FF3D]/30 border border-[#4B5E14]/25 text-[#14150F] text-xs font-medium flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-[#4B5E14]" />
          <span>{successMessage}</span>
        </div>
      )}

      {errorMessage && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
          <span>{errorMessage}</span>
        </div>
      )}

      {sourceImage ? (
        <div className="p-5 rounded-2xl bg-[var(--bg-main)] border border-[var(--border-line)] space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[var(--border-subtle)]">
            <div className="flex items-center gap-2 text-sm font-display font-bold text-[var(--text-primary)]">
              <Crop className="w-4 h-4 text-[var(--accent-primary)]" />
              <span>Crop & Fit Portrait</span>
            </div>

            <div className="flex items-center gap-1.5 text-xs font-mono">
              <button
                type="button"
                onClick={() => setAspectRatio('4:5')}
                className={`px-3 py-1 rounded-lg border transition-colors ${
                  aspectRatio === '4:5'
                    ? 'bg-[#14150F] border-[#14150F] text-[var(--accent-lime)] font-semibold'
                    : 'bg-[var(--bg-surface)] border-[var(--border-line)] text-[var(--text-secondary)]'
                }`}
              >
                4:5 Hero
              </button>
              <button
                type="button"
                onClick={() => setAspectRatio('1:1')}
                className={`px-3 py-1 rounded-lg border transition-colors ${
                  aspectRatio === '1:1'
                    ? 'bg-[#14150F] border-[#14150F] text-[var(--accent-lime)] font-semibold'
                    : 'bg-[var(--bg-surface)] border-[var(--border-line)] text-[var(--text-secondary)]'
                }`}
              >
                1:1 Square
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-6 flex justify-center">
              <div className="p-2 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-line)] shadow-sm max-w-[300px] w-full">
                <canvas
                  ref={canvasRef}
                  className="w-full h-auto rounded-xl object-cover bg-[#14150F] block"
                />
              </div>
            </div>

            <div className="lg:col-span-6 space-y-4 text-xs font-mono">
              <div>
                <div className="flex justify-between text-[var(--text-secondary)] mb-1">
                  <span className="flex items-center gap-1.5">
                    <ZoomIn className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
                    Zoom
                  </span>
                  <span>{zoom.toFixed(2)}x</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setZoom((z) => Math.max(0.5, z - 0.1))}
                    className="p-1.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-line)]"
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
                    className="flex-1 accent-[#4B5E14] cursor-pointer"
                  />
                  <button
                    type="button"
                    onClick={() => setZoom((z) => Math.min(2.5, z + 0.1))}
                    className="p-1.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-line)]"
                  >
                    <ZoomIn className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-[var(--text-secondary)] mb-1">
                  <span className="flex items-center gap-1.5">
                    <Move className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
                    Pan Horizontal
                  </span>
                  <span>{panX}%</span>
                </div>
                <input
                  type="range"
                  min="-80"
                  max="80"
                  step="1"
                  value={panX}
                  onChange={(e) => setPanX(parseInt(e.target.value, 10))}
                  className="w-full accent-[#4B5E14] cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-[var(--text-secondary)] mb-1">
                  <span className="flex items-center gap-1.5">
                    <Move className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
                    Pan Vertical
                  </span>
                  <span>{panY}%</span>
                </div>
                <input
                  type="range"
                  min="-80"
                  max="80"
                  step="1"
                  value={panY}
                  onChange={(e) => setPanY(parseInt(e.target.value, 10))}
                  className="w-full accent-[#4B5E14] cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-[var(--text-secondary)] mb-1">
                  <span>Rotation</span>
                  <span>{rotation}°</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setRotation((r) => (r - 90) % 360)}
                    className="p-1.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-line)]"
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
                    className="flex-1 accent-[#4B5E14] cursor-pointer"
                  />
                  <button
                    type="button"
                    onClick={() => setRotation((r) => (r + 90) % 360)}
                    className="p-1.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-line)]"
                  >
                    <RotateCw className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="pt-3 border-t border-[var(--border-subtle)] flex justify-end gap-2 font-sans">
                <button
                  type="button"
                  onClick={() => setSourceImage(null)}
                  disabled={isProcessing}
                  className="px-4 py-2 rounded-xl border border-[var(--border-line)] bg-[var(--bg-surface)] text-xs font-medium text-[var(--text-primary)]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleApplyCroppedImage}
                  disabled={isProcessing}
                  className="btn-lime inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs disabled:opacity-50"
                >
                  {isProcessing ? (
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Check className="w-3.5 h-3.5" />
                  )}
                  <span>{isProcessing ? 'Saving...' : 'Save Portrait'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-5 flex flex-col items-center">
            {!currentPortraitUrl ? (
              <div className="w-[210px] aspect-[4/5] rounded-2xl p-5 bg-[#14150F] text-[#F3F0E8] flex flex-col items-center justify-center text-center gap-2.5 shadow-sm">
                <div className="w-10 h-10 rounded-xl bg-[var(--accent-lime)] text-[#14150F] flex items-center justify-center font-display font-bold text-sm">
                  MU
                </div>
                <span className="text-xs font-display font-semibold">QA Focus Card Active</span>
                <span className="text-[11px] font-mono text-[#F3F0E8]/60 leading-snug">
                  No portrait uploaded — Hero displays the structured QA card.
                </span>
              </div>
            ) : previewMode === 'hero' ? (
              <div className="w-[210px] aspect-[4/5] rounded-2xl p-1.5 bg-[var(--bg-secondary)] border border-[var(--border-line)] overflow-hidden">
                <img
                  src={currentPortraitUrl}
                  alt="Active profile portrait"
                  className="w-full h-full object-cover rounded-xl"
                />
              </div>
            ) : previewMode === 'circle' ? (
              <div className="w-40 aspect-square rounded-full p-1.5 bg-[var(--bg-secondary)] border border-[var(--border-line)] overflow-hidden">
                <img
                  src={currentPortraitUrl}
                  alt="Active profile portrait"
                  className="w-full h-full object-cover object-top rounded-full"
                />
              </div>
            ) : (
              <div className="w-36 aspect-square rounded-2xl p-1.5 bg-[var(--bg-secondary)] border border-[var(--border-line)] overflow-hidden">
                <img
                  src={currentPortraitUrl}
                  alt="Active profile portrait"
                  className="w-full h-full object-cover rounded-xl"
                />
              </div>
            )}

            {currentPortraitUrl && (
              <div className="flex items-center gap-1 mt-3 p-1 rounded-xl bg-[var(--bg-secondary)]/70 border border-[var(--border-subtle)] text-[11px] font-mono">
                {(['hero', 'circle', 'square'] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setPreviewMode(mode)}
                    className={`px-2.5 py-1 rounded-lg capitalize transition-colors ${
                      previewMode === mode
                        ? 'bg-[#14150F] text-[var(--accent-lime)] font-semibold'
                        : 'text-[var(--text-secondary)]'
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-7 space-y-4">
            <div className="p-4 rounded-xl bg-[var(--bg-main)] border border-[var(--border-subtle)] space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
                  <ImageIcon className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
                  <span>Current Visual Source</span>
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-[var(--accent-lime)]/40 text-[#14150F] font-semibold">
                  {currentPortraitUrl ? 'Portrait Active' : 'QA Focus Card'}
                </span>
              </div>
              <p className="text-xs font-mono text-[var(--text-muted)] break-all">
                {currentPortraitUrl || 'None — Hero displays the editorial QA Focus Card'}
              </p>
            </div>

            {showUrlInput ? (
              <div className="p-4 rounded-xl bg-[var(--bg-main)] border border-[var(--border-line)] space-y-3">
                <label className="block text-[11px] font-mono uppercase tracking-wider text-[var(--text-secondary)]">
                  Image Path or URL
                </label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={urlInput}
                    onChange={(e) => setUrlInput(e.target.value)}
                    placeholder="https://... or /assets/..."
                    className="flex-1 bg-[var(--bg-surface)] border border-[var(--border-line)] rounded-xl px-3.5 py-2 text-xs font-mono text-[var(--text-primary)] focus:outline-none focus:border-[#4B5E14]"
                  />
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={handleApplyUrl}
                      disabled={isProcessing || !urlInput.trim()}
                      className="btn-lime px-4 py-2 rounded-xl text-xs disabled:opacity-50"
                    >
                      Apply
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowUrlInput(false)}
                      className="px-3 py-2 rounded-xl border border-[var(--border-line)] bg-[var(--bg-surface)] text-xs text-[var(--text-primary)]"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="btn-lime inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload & Crop Photo</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowUrlInput(true)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[var(--border-line)] bg-[var(--bg-surface)] hover:bg-[var(--bg-secondary)] text-xs font-medium text-[var(--text-primary)]"
                >
                  <LinkIcon className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
                  <span>Set from URL</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
