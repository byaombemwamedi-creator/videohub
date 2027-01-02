'use client';
import { useState, useRef, useEffect } from 'react';
import {
  Upload, Download, Camera, Square, Scissors, Volume2, VolumeX, Stamp,
  Loader2, Type, Palette, Sparkles, Film, Music, Play, SkipForward,
  Crop, ZoomIn, RotateCw, Image as ImageIcon, Save, RotateCcw, Trash2, Gauge
} from 'lucide-react';
import Link from 'next/link';
import {
  editVideoCanvas, CanvasEditOptions, AspectRatio, TextAnimation,
  BuiltInMusic, TextPosition, ExportQuality
} from '@/lib/canvasEditor';

const FILTERS = [
  { id: 'none', label: 'Original' },
  { id: 'bw', label: 'B&W' },
  { id: 'sepia', label: 'Sepia' },
  { id: 'vivid', label: 'Vivid' },
  { id: 'cold', label: 'Baridi' },
  { id: 'warm', label: 'Joto' },
  { id: 'vintage', label: 'Vintage' },
] as const;

const TEMPLATES = [
  { id: 'none', label: 'Bila' },
  { id: 'habari', label: 'Habari' },
  { id: 'muziki', label: 'Muziki' },
  { id: 'elimu', label: 'Elimu' },
  { id: 'vichekesho', label: 'Vichekesho' },
  { id: 'michezo', label: 'Michezo' },
  { id: 'teknolojia', label: 'Teknolojia' },
] as const;

const RATIOS: { id: AspectRatio; label: string }[] = [
  { id: '16:9', label: 'YouTube (16:9)' },
  { id: '9:16', label: 'TikTok/Shorts (9:16)' },
  { id: '1:1', label: 'Instagram (1:1)' },
  { id: '4:5', label: 'Facebook (4:5)' },
  { id: '4:3', label: 'Classic (4:3)' },
];

const ANIMATIONS: { id: TextAnimation; label: string }[] = [
  { id: 'none', label: 'Bila' },
  { id: 'fade', label: 'Fade' },
  { id: 'slide', label: 'Slide' },
  { id: 'zoom', label: 'Zoom' },
  { id: 'bounce', label: 'Bounce' },
  { id: 'rotate', label: 'Rotate' },
  { id: 'flip', label: 'Flip' },
  { id: 'glitch', label: 'Glitch' },
  { id: 'typewriter', label: 'Type' },
  { id: 'neon', label: 'Neon' },
];

const BUILTIN_MUSIC: { id: BuiltInMusic; label: string }[] = [
  { id: 'none', label: 'Bila' },
  { id: 'upbeat', label: 'Upbeat' },
  { id: 'chill', label: 'Chill' },
  { id: 'dramatic', label: 'Dramatic' },
  { id: 'news', label: 'News' },
  { id: 'comedy', label: 'Comedy' },
];

const POSITIONS: { id: TextPosition; label: string }[] = [
  { id: 'top', label: 'Juu' },
  { id: 'middle', label: 'Kati' },
  { id: 'bottom', label: 'Chini' },
];

const QUALITIES: { id: ExportQuality; label: string }[] = [
  { id: 'low', label: 'Low' },
  { id: 'medium', label: 'Medium' },
  { id: 'high', label: 'High' },
];

export default function StudioPage() {
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoUrl, setVideoUrl] = useState<string>('');
  const [recording, setRecording] = useState(false);
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);

  const [startTime, setStartTime] = useState(0);
  const [endTime, setEndTime] = useState(0);
  const [cutStart, setCutStart] = useState<number | undefined>(undefined);
  const [cutEnd, setCutEnd] = useState<number | undefined>(undefined);
  const [speed, setSpeed] = useState(1);
  const [mute, setMute] = useState(false);
  const [volume, setVolume] = useState(100);
  const [watermark, setWatermark] = useState(true);
  const [filter, setFilter] = useState<CanvasEditOptions['filter']>('none');
  const [text, setText] = useState('');
  const [textColor, setTextColor] = useState('white');
  const [textSize, setTextSize] = useState(48);
  const [textAnimation, setTextAnimation] = useState<TextAnimation>('none');
  const [textPosition, setTextPosition] = useState<TextPosition>('bottom');
  const [textBox, setTextBox] = useState(false);
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('16:9');
  const [rotate, setRotate] = useState<0 | 90 | 180 | 270>(0);
  const [zoom, setZoom] = useState(1);
  const [intro, setIntro] = useState(false);
  const [introText, setIntroText] = useState('VideoHub');
  const [introSubtext, setIntroSubtext] = useState('Original');
  const [outro, setOutro] = useState(false);
  const [outroText, setOutroText] = useState('VideoHub');
  const [outroSubtext, setOutroSubtext] = useState('Tazama zaidi kwenye VideoHub');
  const [template, setTemplate] = useState<CanvasEditOptions['template']>('none');
  const [bgMusic, setBgMusic] = useState<File | null>(null);
  const [builtInMusic, setBuiltInMusic] = useState<BuiltInMusic>('none');
  const [bgColor, setBgColor] = useState('#0a0a0f');
  const [bgImage, setBgImage] = useState<File | null>(null);
  const [blurBg, setBlurBg] = useState(false);
  const [reverse, setReverse] = useState(false);
  const [logo, setLogo] = useState<File | null>(null);
  const [quality, setQuality] = useState<ExportQuality>('medium');

  const [showTextPanel, setShowTextPanel] = useState(false);
  const [showFilterPanel, setShowFilterPanel] = useState(false);
  const [showTemplatePanel, setShowTemplatePanel] = useState(false);
  const [showRatioPanel, setShowRatioPanel] = useState(false);
  const [showCutPanel, setShowCutPanel] = useState(false);
  const [showMusicPanel, setShowMusicPanel] = useState(false);
  const [showIntroPanel, setShowIntroPanel] = useState(false);
  const [showOutroPanel, setShowOutroPanel] = useState(false);
  const [showBgPanel, setShowBgPanel] = useState(false);
  const [showQualityPanel, setShowQualityPanel] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // LIVE PREVIEW - filters na text vinaonekana kwenye video element
  const previewFilter = FILTERS.find((f) => f.id === filter)?.id || 'none';
  const previewCss: Record<string, string> = {
    none: 'none',
    bw: 'grayscale(100%)',
    sepia: 'sepia(100%)',
    vivid: 'saturate(180%) contrast(110%)',
    cold: 'hue-rotate(180deg) saturate(120%)',
    warm: 'sepia(30%) saturate(140%)',
    vintage: 'sepia(60%) contrast(90%) brightness(90%)',
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: true });
      streamRef.current = stream;
      if (videoRef.current) { videoRef.current.srcObject = stream; videoRef.current.play(); }
      const mr = new MediaRecorder(stream);
      setMediaRecorder(mr);
      const localChunks: Blob[] = [];
      mr.ondataavailable = (e) => { if (e.data.size > 0) localChunks.push(e.data); };
      mr.onstop = () => {
        const blob = new Blob(localChunks, { type: 'video/webm' });
        const file = new File([blob], 'recorded.webm', { type: 'video/webm' });
        setVideoFile(file);
        setVideoUrl(URL.createObjectURL(blob));
        streamRef.current?.getTracks().forEach((t) => t.stop());
      };
      mr.start();
      setRecording(true);
    } catch (e: any) { alert('Imeshindwa kufungua kamera: ' + e.message); }
  };

  const stopRecording = () => {
    if (mediaRecorder && mediaRecorder.state !== 'inactive') {
      mediaRecorder.stop();
      setRecording(false);
    }
  };

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setVideoFile(f);
    setVideoUrl(URL.createObjectURL(f));
  };

  const onVideoLoaded = () => {
    if (videoRef.current) {
      const d = videoRef.current.duration || 0;
      setDuration(d);
      setEndTime(Number(d.toFixed(2)));
    }
  };

  const applyEdit = async () => {
    if (!videoFile) return;
    setProcessing(true);
    setProgress(0);
    try {
      const opts: CanvasEditOptions = {
        startTime: startTime > 0 ? startTime : undefined,
        endTime: endTime > 0 && endTime < duration ? endTime : undefined,
        cutStart, cutEnd, speed, mute, volume, watermark, filter,
        text, textColor, textSize, textAnimation, textPosition, textBox,
        aspectRatio, rotate, zoom, intro, introText, introSubtext,
        outro, outroText, outroSubtext, template, bgMusic, builtInMusic,
        bgColor, bgImage, blurBg, reverse, logo, quality,
      };
      const blob = await editVideoCanvas(videoFile, opts, (p) => setProgress(p));
      const file = new File([blob], 'edited.webm', { type: 'video/webm' });
      setVideoFile(file);
      setVideoUrl(URL.createObjectURL(blob));
    } catch (e: any) { alert('Imeshindwa kuhariri: ' + e.message); }
    setProcessing(false);
  };

  const downloadVideo = () => {
    if (!videoUrl) return;
    const a = document.createElement('a');
    a.href = videoUrl;
    a.download = videoFile?.name || 'videohub-video.webm';
    a.click();
  };

  // Save/Load project settings
  const saveProject = () => {
    const data = {
      startTime, endTime, cutStart, cutEnd, speed, mute, volume, watermark,
      filter, text, textColor, textSize, textAnimation, textPosition, textBox,
      aspectRatio, rotate, zoom, intro, introText, introSubtext,
      outro, outroText, outroSubtext, template, builtInMusic, bgColor, blurBg,
      reverse, quality,
    };
    localStorage.setItem('videohub_project', JSON.stringify(data));
    alert('Mradi umehifadhiwa!');
  };

  const loadProject = () => {
    const raw = localStorage.getItem('videohub_project');
    if (!raw) { alert('Hakuna mradi uliohifadhiwa'); return; }
    const d = JSON.parse(raw);
    setStartTime(d.startTime ?? 0);
    setEndTime(d.endTime ?? 0);
    setCutStart(d.cutStart);
    setCutEnd(d.cutEnd);
    setSpeed(d.speed ?? 1);
    setMute(d.mute ?? false);
    setVolume(d.volume ?? 100);
    setWatermark(d.watermark ?? true);
    setFilter(d.filter ?? 'none');
    setText(d.text ?? '');
    setTextColor(d.textColor ?? 'white');
    setTextSize(d.textSize ?? 48);
    setTextAnimation(d.textAnimation ?? 'none');
    setTextPosition(d.textPosition ?? 'bottom');
    setTextBox(d.textBox ?? false);
    setAspectRatio(d.aspectRatio ?? '16:9');
    setRotate(d.rotate ?? 0);
    setZoom(d.zoom ?? 1);
    setIntro(d.intro ?? false);
    setIntroText(d.introText ?? 'VideoHub');
    setIntroSubtext(d.introSubtext ?? 'Original');
    setOutro(d.outro ?? false);
    setOutroText(d.outroText ?? 'VideoHub');
    setOutroSubtext(d.outroSubtext ?? 'Tazama zaidi kwenye VideoHub');
    setTemplate(d.template ?? 'none');
    setBuiltInMusic(d.builtInMusic ?? 'none');
    setBgColor(d.bgColor ?? '#0a0a0f');
    setBlurBg(d.blurBg ?? false);
    setReverse(d.reverse ?? false);
    setQuality(d.quality ?? 'medium');
    alert('Mradi umepakiwa!');
  };

  useEffect(() => {
    return () => {
      if (videoUrl) URL.revokeObjectURL(videoUrl);
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, [videoUrl]);

  return (
    <div className="max-w-3xl mx-auto p-4 sm:p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">🎬 VideoHub Studio Pro</h1>
        <Link href="/" className="text-sm text-gray-400 hover:text-white">Nyumbani</Link>
      </div>

      {/* LIVE PREVIEW */}
      <div className="aspect-video rounded-2xl overflow-hidden glass mb-4 bg-black relative">
        {videoUrl ? (
          <>
            <video
              ref={videoRef}
              src={videoUrl}
              controls
              onLoadedMetadata={onVideoLoaded}
              className="w-full h-full"
              style={{
                filter: previewCss[previewFilter],
                transform: `rotate(${rotate}deg) scale(${zoom})`,
              }}
            />
            {/* Text Live Preview */}
            {text && (
              <div
                className={`absolute pointer-events-none px-3 py-1 font-bold text-center ${
                  textBox ? 'bg-black/60 rounded-lg' : ''
                }`}
                style={{
                  color: textColor,
                  fontSize: `${textSize}px`,
                  left: '50%',
                  transform: 'translateX(-50%)',
                  top: textPosition === 'top' ? '10%' : textPosition === 'middle' ? '50%' : 'auto',
                  bottom: textPosition === 'bottom' ? '5%' : 'auto',
                  textShadow: '2px 2px 4px rgba(0,0,0,0.8)',
                }}
              >
                {text}
              </div>
            )}
            {watermark && (
              <div className="absolute top-2 right-2 px-2 py-0.5 rounded text-xs font-bold bg-black/50 text-white pointer-events-none">
                VideoHub
              </div>
            )}
          </>
        ) : (
          <video ref={videoRef} className="w-full h-full object-cover" muted playsInline />
        )}
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        {!recording && !videoUrl && (
          <>
            <button onClick={startRecording} className="px-4 py-2.5 rounded-xl bg-red-500 hover:bg-red-600 text-sm font-medium flex items-center gap-2">
              <Camera className="w-4 h-4" /> Rekodi
            </button>
            <label className="px-4 py-2.5 rounded-xl bg-indigo-500 hover:bg-indigo-600 text-sm font-medium flex items-center gap-2 cursor-pointer">
              <Upload className="w-4 h-4" /> Pakia Faili
              <input type="file" accept="video/*" onChange={onFileChange} className="hidden" />
            </label>
            <button onClick={loadProject} className="px-4 py-2.5 rounded-xl glass text-sm font-medium flex items-center gap-2">
              <RotateCcw className="w-4 h-4" /> Pakia Mradi
            </button>
          </>
        )}
        {recording && (
          <button onClick={stopRecording} className="px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-sm font-medium flex items-center gap-2 animate-pulse">
            <Square className="w-4 h-4" /> Simamisha
          </button>
        )}
      </div>

      {videoUrl && !processing && (
        <div className="glass rounded-2xl p-4 mb-4 space-y-4">
          <h2 className="font-semibold flex items-center gap-2"><Scissors className="w-4 h-4" /> Hariri Video</h2>

          {/* Timeline */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs text-gray-400">
              <span>Mwanzo: {startTime.toFixed(1)}s</span>
              <span>Mwisho: {endTime.toFixed(1)}s</span>
            </div>
            <input type="range" min={0} max={duration} step={0.1} value={startTime}
              onChange={(e) => setStartTime(Math.min(Number(e.target.value), endTime - 0.5))}
              className="w-full accent-indigo-500" />
            <input type="range" min={0} max={duration} step={0.1} value={endTime}
              onChange={(e) => setEndTime(Math.max(Number(e.target.value), startTime + 0.5))}
              className="w-full accent-indigo-500" />
          </div>

          {/* Speed */}
          <div className="grid grid-cols-3 gap-2">
            {[0.5, 1, 2].map((s) => (
              <button key={s} onClick={() => setSpeed(s)}
                className={`px-3 py-2 rounded-xl text-sm ${speed === s ? 'bg-indigo-500' : 'glass'}`}>
                {s}x
              </button>
            ))}
          </div>

          {/* Volume */}
          <div className="flex items-center gap-2 glass rounded-xl px-3 py-2">
            <Volume2 className="w-4 h-4" />
            <span className="text-xs">Sauti: {volume}%</span>
            <input type="range" min={0} max={100} value={volume}
              onChange={(e) => setVolume(Number(e.target.value))}
              className="flex-1 accent-indigo-500" />
          </div>

          {/* Tools Grid */}
          <div className="flex flex-wrap gap-2">
            <button onClick={() => setMute(!mute)} className={`px-3 py-2 rounded-xl text-sm flex items-center gap-1 ${mute ? 'bg-indigo-500' : 'glass'}`}>
              {mute ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />} Mute
            </button>
            <button onClick={() => setWatermark(!watermark)} className={`px-3 py-2 rounded-xl text-sm flex items-center gap-1 ${watermark ? 'bg-indigo-500' : 'glass'}`}>
              <Stamp className="w-4 h-4" /> Watermark
            </button>
            <button onClick={() => setShowFilterPanel(!showFilterPanel)} className={`px-3 py-2 rounded-xl text-sm flex items-center gap-1 ${showFilterPanel ? 'bg-indigo-500' : 'glass'}`}>
              <Palette className="w-4 h-4" /> Filter
            </button>
            <button onClick={() => setShowTextPanel(!showTextPanel)} className={`px-3 py-2 rounded-xl text-sm flex items-center gap-1 ${showTextPanel ? 'bg-indigo-500' : 'glass'}`}>
              <Type className="w-4 h-4" /> Maandishi
            </button>
            <button onClick={() => setShowRatioPanel(!showRatioPanel)} className={`px-3 py-2 rounded-xl text-sm flex items-center gap-1 ${showRatioPanel ? 'bg-indigo-500' : 'glass'}`}>
              <Crop className="w-4 h-4" /> Ukubwa
            </button>
            <button onClick={() => setShowCutPanel(!showCutPanel)} className={`px-3 py-2 rounded-xl text-sm flex items-center gap-1 ${showCutPanel ? 'bg-indigo-500' : 'glass'}`}>
              <Scissors className="w-4 h-4" /> Kata
            </button>
            <button onClick={() => setShowIntroPanel(!showIntroPanel)} className={`px-3 py-2 rounded-xl text-sm flex items-center gap-1 ${showIntroPanel ? 'bg-indigo-500' : 'glass'}`}>
              <Play className="w-4 h-4" /> Intro
            </button>
            <button onClick={() => setShowOutroPanel(!showOutroPanel)} className={`px-3 py-2 rounded-xl text-sm flex items-center gap-1 ${showOutroPanel ? 'bg-indigo-500' : 'glass'}`}>
              <SkipForward className="w-4 h-4" /> Outro
            </button>
            <button onClick={() => setShowTemplatePanel(!showTemplatePanel)} className={`px-3 py-2 rounded-xl text-sm flex items-center gap-1 ${showTemplatePanel ? 'bg-indigo-500' : 'glass'}`}>
              <Film className="w-4 h-4" /> Template
            </button>
            <button onClick={() => setShowMusicPanel(!showMusicPanel)} className={`px-3 py-2 rounded-xl text-sm flex items-center gap-1 ${showMusicPanel ? 'bg-indigo-500' : 'glass'}`}>
              <Music className="w-4 h-4" /> Muziki
            </button>
            <button onClick={() => setShowBgPanel(!showBgPanel)} className={`px-3 py-2 rounded-xl text-sm flex items-center gap-1 ${showBgPanel ? 'bg-indigo-500' : 'glass'}`}>
              <ImageIcon className="w-4 h-4" /> Mandhari
            </button>
            <button onClick={() => setShowQualityPanel(!showQualityPanel)} className={`px-3 py-2 rounded-xl text-sm flex items-center gap-1 ${showQualityPanel ? 'bg-indigo-500' : 'glass'}`}>
              <Gauge className="w-4 h-4" /> Ubora
            </button>
            <button onClick={() => setRotate(((rotate + 90) % 360) as 0 | 90 | 180 | 270)} className="px-3 py-2 rounded-xl text-sm flex items-center gap-1 glass">
              <RotateCw className="w-4 h-4" /> Zungusha ({rotate}°)
            </button>
            <button onClick={() => setReverse(!reverse)} className={`px-3 py-2 rounded-xl text-sm flex items-center gap-1 ${reverse ? 'bg-indigo-500' : 'glass'}`}>
              <RotateCcw className="w-4 h-4" /> Reverse
            </button>
            <button onClick={() => setBlurBg(!blurBg)} className={`px-3 py-2 rounded-xl text-sm flex items-center gap-1 ${blurBg ? 'bg-indigo-500' : 'glass'}`}>
              <ImageIcon className="w-4 h-4" /> Blur Nyuma
            </button>
          </div>

          {showFilterPanel && (
            <div className="grid grid-cols-3 gap-2">
              {FILTERS.map((f) => (
                <button key={f.id} onClick={() => setFilter(f.id)}
                  className={`px-3 py-2 rounded-xl text-xs ${filter === f.id ? 'bg-indigo-500' : 'glass'}`}>
                  {f.label}
                </button>
              ))}
            </div>
          )}

          {showRatioPanel && (
            <div className="grid grid-cols-2 gap-2">
              {RATIOS.map((r) => (
                <button key={r.id} onClick={() => setAspectRatio(r.id)}
                  className={`px-3 py-2 rounded-xl text-xs ${aspectRatio === r.id ? 'bg-indigo-500' : 'glass'}`}>
                  {r.label}
                </button>
              ))}
            </div>
          )}

          {showCutPanel && (
            <div className="space-y-2">
              <p className="text-xs text-gray-400">Chagua sehemu ya kati ya kuondoa:</p>
              <div className="flex gap-2">
                <label className="flex-1 text-xs">
                  Kuanzia
                  <input type="number" min={startTime} max={endTime} value={cutStart ?? ''}
                    onChange={(e) => setCutStart(e.target.value ? Number(e.target.value) : undefined)}
                    className="w-full mt-1 px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-sm" />
                </label>
                <label className="flex-1 text-xs">
                  Hadi
                  <input type="number" min={startTime} max={endTime} value={cutEnd ?? ''}
                    onChange={(e) => setCutEnd(e.target.value ? Number(e.target.value) : undefined)}
                    className="w-full mt-1 px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-sm" />
                </label>
              </div>
            </div>
          )}

          {showTextPanel && (
            <div className="space-y-2">
              <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Andika maandishi..."
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-sm" />
              <div className="flex gap-2">
                <input type="color" value={textColor} onChange={(e) => setTextColor(e.target.value)} className="w-12 h-10 rounded-lg" />
                <input type="range" min={24} max={96} value={textSize} onChange={(e) => setTextSize(Number(e.target.value))} className="flex-1 accent-indigo-500" />
              </div>
              <div className="grid grid-cols-3 gap-2">
                {POSITIONS.map((p) => (
                  <button key={p.id} onClick={() => setTextPosition(p.id)}
                    className={`px-2 py-1.5 rounded-lg text-xs ${textPosition === p.id ? 'bg-indigo-500' : 'glass'}`}>
                    {p.label}
                  </button>
                ))}
              </div>
              <button onClick={() => setTextBox(!textBox)} className={`px-3 py-2 rounded-xl text-xs ${textBox ? 'bg-indigo-500' : 'glass'}`}>
                Box nyuma ya maandishi
              </button>
              <div className="grid grid-cols-5 gap-2">
                {ANIMATIONS.map((a) => (
                  <button key={a.id} onClick={() => setTextAnimation(a.id)}
                    className={`px-2 py-1.5 rounded-lg text-xs ${textAnimation === a.id ? 'bg-indigo-500' : 'glass'}`}>
                    {a.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {showIntroPanel && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium">Washa Intro</label>
                <button onClick={() => setIntro(!intro)} className={`px-3 py-1 rounded-lg text-xs ${intro ? 'bg-indigo-500' : 'glass'}`}>
                  {intro ? 'ON' : 'OFF'}
                </button>
              </div>
              <input value={introText} onChange={(e) => setIntroText(e.target.value)} placeholder="Maandishi makuu ya intro"
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-sm" />
              <input value={introSubtext} onChange={(e) => setIntroSubtext(e.target.value)} placeholder="Maandishi madogo ya intro"
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-sm" />
            </div>
          )}

          {showOutroPanel && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium">Washa Outro</label>
                <button onClick={() => setOutro(!outro)} className={`px-3 py-1 rounded-lg text-xs ${outro ? 'bg-indigo-500' : 'glass'}`}>
                  {outro ? 'ON' : 'OFF'}
                </button>
              </div>
              <input value={outroText} onChange={(e) => setOutroText(e.target.value)} placeholder="Maandishi makuu ya outro"
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-sm" />
              <input value={outroSubtext} onChange={(e) => setOutroSubtext(e.target.value)} placeholder="Maandishi madogo ya outro"
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-sm" />
            </div>
          )}

          {showTemplatePanel && (
            <div className="grid grid-cols-3 gap-2">
              {TEMPLATES.map((t) => (
                <button key={t.id} onClick={() => setTemplate(t.id)}
                  className={`px-3 py-2 rounded-xl text-xs ${template === t.id ? 'bg-indigo-500' : 'glass'}`}>
                  {t.label}
                </button>
              ))}
            </div>
          )}

          {showMusicPanel && (
            <div className="space-y-2">
              <p className="text-xs text-gray-400">Muziki wa Ndani:</p>
              <div className="grid grid-cols-3 gap-2">
                {BUILTIN_MUSIC.map((m) => (
                  <button key={m.id} onClick={() => setBuiltInMusic(m.id)}
                    className={`px-3 py-2 rounded-xl text-xs ${builtInMusic === m.id ? 'bg-indigo-500' : 'glass'}`}>
                    {m.label}
                  </button>
                ))}
              </div>
              <label className="flex items-center gap-2 cursor-pointer glass rounded-xl px-3 py-2 text-sm">
                <Music className="w-4 h-4" />
                <span className="flex-1">{bgMusic ? bgMusic.name : 'Pakia faili la mp3'}</span>
                <input type="file" accept="audio/*" onChange={(e) => setBgMusic(e.target.files?.[0] || null)} className="hidden" />
              </label>
              {bgMusic && (
                <button onClick={() => setBgMusic(null)} className="px-3 py-2 rounded-xl bg-red-500/80 text-xs flex items-center gap-1">
                  <Trash2 className="w-3 h-3" /> Ondoa Muziki
                </button>
              )}
            </div>
          )}

          {showBgPanel && (
            <div className="space-y-2">
              <p className="text-xs text-gray-400">Mandhari ya Nyuma (kwa video za wima):</p>
              <div className="flex items-center gap-2">
                <input type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="w-12 h-10 rounded-lg" />
                <span className="text-xs">Rangi ya nyuma</span>
              </div>
              <label className="flex items-center gap-2 cursor-pointer glass rounded-xl px-3 py-2 text-sm">
                <ImageIcon className="w-4 h-4" />
                <span className="flex-1">{bgImage ? bgImage.name : 'Pakia picha ya nyuma'}</span>
                <input type="file" accept="image/*" onChange={(e) => setBgImage(e.target.files?.[0] || null)} className="hidden" />
              </label>
              {bgImage && (
                <button onClick={() => setBgImage(null)} className="px-3 py-2 rounded-xl bg-red-500/80 text-xs flex items-center gap-1">
                  <Trash2 className="w-3 h-3" /> Ondoa Picha
                </button>
              )}
              <label className="flex items-center gap-2 cursor-pointer glass rounded-xl px-3 py-2 text-sm">
                <Sparkles className="w-4 h-4" />
                <span className="flex-1">{logo ? logo.name : 'Pakia Logo/Sticker'}</span>
                <input type="file" accept="image/*" onChange={(e) => setLogo(e.target.files?.[0] || null)} className="hidden" />
              </label>
              {logo && (
                <button onClick={() => setLogo(null)} className="px-3 py-2 rounded-xl bg-red-500/80 text-xs flex items-center gap-1">
                  <Trash2 className="w-3 h-3" /> Ondoa Logo
                </button>
              )}
            </div>
          )}

          {showQualityPanel && (
            <div className="grid grid-cols-3 gap-2">
              {QUALITIES.map((q) => (
                <button key={q.id} onClick={() => setQuality(q.id)}
                  className={`px-3 py-2 rounded-xl text-xs ${quality === q.id ? 'bg-indigo-500' : 'glass'}`}>
                  {q.label}
                </button>
              ))}
            </div>
          )}

          <div className="flex items-center gap-2 glass rounded-xl px-3 py-2">
            <ZoomIn className="w-4 h-4" />
            <span className="text-xs">Zoom: {zoom.toFixed(1)}x</span>
            <input type="range" min={1} max={2} step={0.1} value={zoom}
              onChange={(e) => setZoom(Number(e.target.value))}
              className="flex-1 accent-indigo-500" />
          </div>

          <div className="flex flex-wrap gap-2 pt-2">
            <button onClick={applyEdit} className="px-4 py-2.5 rounded-xl bg-indigo-500 hover:bg-indigo-600 text-sm font-medium flex items-center gap-2">
              <Sparkles className="w-4 h-4" /> Tumia Mabadiliko
            </button>
            <button onClick={downloadVideo} className="px-4 py-2.5 rounded-xl bg-green-500 hover:bg-green-600 text-sm font-medium flex items-center gap-2">
              <Download className="w-4 h-4" /> Pakua
            </button>
            <button onClick={saveProject} className="px-4 py-2.5 rounded-xl glass text-sm font-medium flex items-center gap-2">
              <Save className="w-4 h-4" /> Hifadhi Mradi
            </button>
          </div>
        </div>
      )}

      {processing && (
        <div className="glass rounded-2xl p-6 text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-3 text-indigo-400" />
          <p className="text-sm mb-2">Inaprocess video... {progress}%</p>
          <div className="w-full bg-white/10 rounded-full h-2 overflow-hidden">
            <div className="bg-indigo-500 h-full transition-all" style={{ width: progress + '%' }} />
          </div>
        </div>
      )}
    </div>
  );
}
