export type AspectRatio = '16:9' | '9:16' | '1:1' | '4:5' | '4:3';
export type TextAnimation =
  | 'none' | 'fade' | 'slide' | 'zoom' | 'bounce'
  | 'rotate' | 'flip' | 'glitch' | 'typewriter' | 'neon';
export type BuiltInMusic = 'none' | 'upbeat' | 'chill' | 'dramatic' | 'news' | 'comedy';
export type TextPosition = 'top' | 'middle' | 'bottom';
export type ExportQuality = 'low' | 'medium' | 'high';

export type CanvasEditOptions = {
  startTime?: number;
  endTime?: number;
  cutStart?: number;
  cutEnd?: number;
  speed?: number;
  mute?: boolean;
  volume?: number; // 0-100
  watermark?: boolean;
  filter?: 'none' | 'bw' | 'sepia' | 'vivid' | 'cold' | 'warm' | 'vintage';
  text?: string;
  textColor?: string;
  textSize?: number;
  textAnimation?: TextAnimation;
  textPosition?: TextPosition;
  textBox?: boolean;
  aspectRatio?: AspectRatio;
  rotate?: 0 | 90 | 180 | 270;
  intro?: boolean;
  introText?: string;
  introSubtext?: string;
  outro?: boolean;
  outroText?: string;
  outroSubtext?: string;
  template?: 'none' | 'habari' | 'muziki' | 'elimu' | 'vichekesho' | 'michezo' | 'teknolojia';
  bgMusic?: File | null;
  builtInMusic?: BuiltInMusic;
  bgColor?: string;
  bgImage?: File | null;
  blurBg?: boolean;
  zoom?: number;
  reverse?: boolean;
  logo?: File | null;
  quality?: ExportQuality;
};

const CSS_FILTERS: Record<string, string> = {
  none: 'none',
  bw: 'grayscale(100%)',
  sepia: 'sepia(100%)',
  vivid: 'saturate(180%) contrast(110%)',
  cold: 'hue-rotate(180deg) saturate(120%)',
  warm: 'sepia(30%) saturate(140%)',
  vintage: 'sepia(60%) contrast(90%) brightness(90%)',
};

const TEMPLATES: Record<string, { color: string; accent: string; label: string }> = {
  none: { color: '#0a0a0f', accent: '#6366f1', label: '' },
  habari: { color: '#0a0a0f', accent: '#ef4444', label: 'HABARI' },
  muziki: { color: '#1a0a2e', accent: '#ec4899', label: 'MUZIKI' },
  elimu: { color: '#0a1a2e', accent: '#3b82f6', label: 'ELIMU' },
  vichekesho: { color: '#1a1a0a', accent: '#eab308', label: 'VICHECHEKSHO' },
  michezo: { color: '#0a1a0a', accent: '#22c55e', label: 'MICHEZO' },
  teknolojia: { color: '#0a0a2e', accent: '#8b5cf6', label: 'TEKNOLOJIA' },
};

const MUSIC_NOTES: Record<BuiltInMusic, { freq: number[]; tempo: number }> = {
  none: { freq: [], tempo: 0 },
  upbeat: { freq: [261.63, 329.63, 392.0, 523.25], tempo: 0.15 },
  chill: { freq: [220.0, 277.18, 329.63, 440.0], tempo: 0.3 },
  dramatic: { freq: [130.81, 155.56, 196.0, 261.63], tempo: 0.25 },
  news: { freq: [293.66, 369.99, 440.0, 587.33], tempo: 0.2 },
  comedy: { freq: [392.0, 493.88, 587.33, 783.99], tempo: 0.12 },
};

const QUALITY_BITRATE: Record<ExportQuality, number> = {
  low: 1200000,
  medium: 2500000,
  high: 5000000,
};

function getDimensions(videoW: number, videoH: number, ratio: AspectRatio, rotate: number) {
  const short = Math.min(videoW, videoH);
  let w = 0, h = 0;
  switch (ratio) {
    case '9:16': w = Math.round(short * 0.5625); h = short; break;
    case '1:1': w = short; h = short; break;
    case '4:5': w = Math.round(short * 0.8); h = short; break;
    case '4:3': w = short; h = Math.round(short * 0.75); break;
    default: w = Math.round(short * 1.777); h = short;
  }
  if (rotate === 90 || rotate === 270) return { w: h, h: w };
  return { w, h };
}

function playBuiltInMusic(ctx: AudioContext, dest: MediaStreamAudioDestinationNode, music: BuiltInMusic, duration: number) {
  if (music === 'none') return;
  const { freq, tempo } = MUSIC_NOTES[music];
  if (!freq.length) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.connect(gain);
  gain.connect(dest);
  let start = ctx.currentTime;
  const total = ctx.currentTime + duration;
  gain.gain.setValueAtTime(0.05, ctx.currentTime);
  const scheduleNote = (i: number) => {
    if (start >= total) { osc.stop(); return; }
    osc.frequency.setValueAtTime(freq[i % freq.length], start);
    start += tempo;
    setTimeout(() => scheduleNote(i + 1), tempo * 1000);
  };
  osc.start();
  scheduleNote(0);
}

export async function editVideoCanvas(
  inputFile: File,
  options: CanvasEditOptions,
  onProgress?: (p: number) => void
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const video = document.createElement('video');
    video.src = URL.createObjectURL(inputFile);
    video.playsInline = true;
    video.crossOrigin = 'anonymous';
    video.muted = true;

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d')!;

    let mediaRecorder: MediaRecorder;
    const chunks: Blob[] = [];
    let audioCtx: AudioContext | null = null;
    let logoImg: HTMLImageElement | null = null;
    let bgImg: HTMLImageElement | null = null;

    const template = TEMPLATES[options.template || 'none'];
    const introDuration = options.intro ? 2000 : 0;
    const outroDuration = options.outro ? 2000 : 0;

    const loadImages = async () => {
      const promises: Promise<void>[] = [];
      if (options.logo) {
        promises.push(new Promise((res) => {
          const img = new Image();
          img.onload = () => { logoImg = img; res(); };
          img.onerror = () => res();
          img.src = URL.createObjectURL(options.logo!);
        }));
      }
      if (options.bgImage) {
        promises.push(new Promise((res) => {
          const img = new Image();
          img.onload = () => { bgImg = img; res(); };
          img.onerror = () => res();
          img.src = URL.createObjectURL(options.bgImage!);
        }));
      }
      await Promise.all(promises);
    };

    video.onloadedmetadata = async () => {
      await loadImages();

      const start = options.startTime ?? 0;
      const end = options.endTime ?? video.duration;
      const cutS = options.cutStart;
      const cutE = options.cutEnd;
      const totalDuration = (end - start) * 1000 + introDuration + outroDuration;
      const rotate = options.rotate || 0;

      const dims = getDimensions(video.videoWidth, video.videoHeight, options.aspectRatio || '16:9', rotate);
      canvas.width = dims.w;
      canvas.height = dims.h;

      const stream = canvas.captureStream(30);

      // AUDIO
      if (!options.mute) {
        try {
          audioCtx = new AudioContext();
          const source = audioCtx.createMediaElementSource(video);
          const gain = audioCtx.createGain();
          gain.gain.value = (options.volume ?? 100) / 100;
          source.connect(gain);
          const dest = audioCtx.createMediaStreamDestination();
          gain.connect(dest);
          gain.connect(audioCtx.destination);
          dest.stream.getAudioTracks().forEach((t) => stream.addTrack(t));

          if (options.bgMusic) {
            const bgAudio = new Audio(URL.createObjectURL(options.bgMusic));
            bgAudio.loop = true;
            const bgSource = audioCtx.createMediaElementSource(bgAudio);
            bgSource.connect(dest);
            bgSource.connect(audioCtx.destination);
            bgAudio.play().catch(() => {});
          }

          if (options.builtInMusic && options.builtInMusic !== 'none') {
            const dur = ((end - start) + (introDuration + outroDuration) / 1000);
            playBuiltInMusic(audioCtx, dest, options.builtInMusic, dur);
          }
        } catch (e) { console.warn('Audio setup failed:', e); }
      }

      const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
        ? 'video/webm;codecs=vp9'
        : 'video/webm';

      mediaRecorder = new MediaRecorder(stream, {
        mimeType,
        videoBitsPerSecond: QUALITY_BITRATE[options.quality || 'medium'],
      });
      mediaRecorder.ondataavailable = (e) => { if (e.data.size > 0) chunks.push(e.data); };
      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'video/webm' });
        if (audioCtx) audioCtx.close();
        URL.revokeObjectURL(video.src);
        resolve(blob);
      };

      mediaRecorder.start();
      const startTime = Date.now();

      const drawCover = () => {
        // Background
        if (bgImg) {
          const bs = Math.max(canvas.width / bgImg.width, canvas.height / bgImg.height);
          const bw = bgImg.width * bs;
          const bh = bgImg.height * bs;
          ctx.drawImage(bgImg, (canvas.width - bw) / 2, (canvas.height - bh) / 2, bw, bh);
        } else {
          ctx.fillStyle = options.bgColor || template.color;
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }

        ctx.save();
        ctx.translate(canvas.width / 2, canvas.height / 2);
        ctx.rotate((rotate * Math.PI) / 180);
        const rw = rotate === 90 || rotate === 270 ? canvas.height : canvas.width;
        const rh = rotate === 90 || rotate === 270 ? canvas.width : canvas.height;
        ctx.translate(-rw / 2, -rh / 2);

        if (options.blurBg) {
          ctx.filter = `blur(20px) ${CSS_FILTERS[options.filter || 'none']}`;
          const scaleB = Math.max(rw / video.videoWidth, rh / video.videoHeight);
          const dwB = video.videoWidth * scaleB;
          const dhB = video.videoHeight * scaleB;
          ctx.drawImage(video, (rw - dwB) / 2, (rh - dhB) / 2, dwB, dhB);
          ctx.filter = 'none';
        }

        ctx.filter = CSS_FILTERS[options.filter || 'none'];
        const zoom = options.zoom || 1;
        const scale = Math.max(rw / video.videoWidth, rh / video.videoHeight) * zoom;
        const dw = video.videoWidth * scale;
        const dh = video.videoHeight * scale;
        ctx.drawImage(video, (rw - dw) / 2, (rh - dh) / 2, dw, dh);
        ctx.restore();
      };

      // INTRO
      if (options.intro) {
        const introEnd = Date.now() + introDuration;
        await new Promise<void>((res) => {
          const drawIntro = () => {
            const now = Date.now();
            const p = Math.min(1, (now - (introEnd - introDuration)) / introDuration);
            ctx.fillStyle = template.color;
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.fillStyle = template.accent;
            ctx.font = `bold ${Math.floor(canvas.height / 10)}px sans-serif`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.globalAlpha = p;
            ctx.fillText(options.introText || 'VideoHub', canvas.width / 2, canvas.height / 2 - 30);
            ctx.font = `bold ${Math.floor(canvas.height / 18)}px sans-serif`;
            ctx.fillStyle = 'white';
            ctx.fillText(options.introSubtext || template.label || 'Original', canvas.width / 2, canvas.height / 2 + 60);
            ctx.globalAlpha = 1;
            if (now < introEnd) requestAnimationFrame(drawIntro);
            else res();
          };
          drawIntro();
        });
      }

      // VIDEO
      video.currentTime = start;
      await new Promise((r) => (video.onseeked = r));
      video.playbackRate = options.reverse ? -(options.speed ?? 1) : (options.speed ?? 1);

      const textStart = Date.now();
      const textAnimDuration = 1000;

      const drawFrame = () => {
        if ((!options.reverse && video.currentTime >= end) || (options.reverse && video.currentTime <= start)) {
          if (options.outro) {
            const outroEnd = Date.now() + outroDuration;
            const drawOutro = () => {
              const now = Date.now();
              const p = Math.min(1, (now - (outroEnd - outroDuration)) / outroDuration);
              ctx.fillStyle = template.color;
              ctx.fillRect(0, 0, canvas.width, canvas.height);
              ctx.fillStyle = template.accent;
              ctx.font = `bold ${Math.floor(canvas.height / 10)}px sans-serif`;
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              ctx.globalAlpha = p;
              ctx.fillText(options.outroText || 'VideoHub', canvas.width / 2, canvas.height / 2 - 40);
              ctx.font = `${Math.floor(canvas.height / 20)}px sans-serif`;
              ctx.fillStyle = 'white';
              ctx.fillText(options.outroSubtext || 'Tazama zaidi kwenye VideoHub', canvas.width / 2, canvas.height / 2 + 40);
              ctx.globalAlpha = 1;
              if (now < outroEnd) requestAnimationFrame(drawOutro);
              else mediaRecorder.stop();
            };
            drawOutro();
          } else {
            mediaRecorder.stop();
          }
          return;
        }

        if (cutS !== undefined && cutE !== undefined && video.currentTime >= cutS && video.currentTime < cutE) {
          video.currentTime = cutE;
          requestAnimationFrame(drawFrame);
          return;
        }

        drawCover();

        // LOGO
        if (logoImg) {
          ctx.save();
          ctx.filter = 'none';
          const lw = canvas.width * 0.15;
          const lh = (logoImg.height / logoImg.width) * lw;
          ctx.drawImage(logoImg, 20, canvas.height - lh - 20, lw, lh);
          ctx.restore();
        }

        // WATERMARK
        if (options.watermark) {
          ctx.save();
          ctx.filter = 'none';
          ctx.font = `bold ${Math.floor(canvas.width / 25)}px sans-serif`;
          ctx.fillStyle = 'rgba(0,0,0,0.4)';
          const text = 'VideoHub';
          const tw = ctx.measureText(text).width;
          ctx.fillRect(canvas.width - tw - 40, 14, tw + 24, 34);
          ctx.fillStyle = 'rgba(255,255,255,0.85)';
          ctx.fillText(text, canvas.width - tw - 28, 40);
          ctx.restore();
        }

        // TEXT
        if (options.text && options.text.trim()) {
          ctx.save();
          ctx.filter = 'none';
          const elapsed = Date.now() - textStart;
          const tp = Math.min(1, elapsed / textAnimDuration);
          const anim = options.textAnimation || 'none';

          const pos = options.textPosition || 'bottom';
          let tx = canvas.width / 2;
          let ty = pos === 'top' ? canvas.height * 0.12 : pos === 'middle' ? canvas.height / 2 : canvas.height - 50;

          let alpha = 1, scale = 1, rotate = 0, flip = false, glitch = false;
          let visibleChars = options.text.length;

          if (anim === 'fade') alpha = tp;
          else if (anim === 'slide') ty += (1 - tp) * 200;
          else if (anim === 'zoom') scale = 0.5 + tp * 0.5;
          else if (anim === 'bounce') ty -= Math.abs(Math.sin(tp * Math.PI)) * 40;
          else if (anim === 'rotate') rotate = (1 - tp) * Math.PI * 2;
          else if (anim === 'flip') flip = tp < 0.5;
          else if (anim === 'glitch') { glitch = true; tx += (Math.random() - 0.5) * 6; }
          else if (anim === 'typewriter') visibleChars = Math.floor(tp * options.text.length);
          else if (anim === 'neon') {
            ctx.shadowColor = options.textColor ?? 'white';
            ctx.shadowBlur = 20 + Math.sin(tp * 10) * 10;
          }

          const displayText = anim === 'typewriter' ? options.text.slice(0, visibleChars) : options.text;

          ctx.translate(tx, ty);
          ctx.rotate(rotate);
          if (flip) ctx.scale(-1, 1);
          ctx.font = `bold ${(options.textSize ?? 48) * scale}px sans-serif`;
          ctx.fillStyle = options.textColor ?? 'white';
          ctx.textAlign = 'center';
          ctx.globalAlpha = alpha;

          if (options.textBox) {
            const metrics = ctx.measureText(displayText);
            const tw = metrics.width;
            const th = (options.textSize ?? 48);
            ctx.fillStyle = 'rgba(0,0,0,0.6)';
            ctx.fillRect(-tw / 2 - 16, -th, tw + 32, th + 20);
            ctx.fillStyle = options.textColor ?? 'white';
          }

          ctx.strokeStyle = 'rgba(0,0,0,0.7)';
          ctx.lineWidth = 6;
          ctx.strokeText(displayText, 0, 0);
          ctx.fillText(displayText, 0, 0);

          if (glitch) {
            ctx.globalAlpha = 0.6;
            ctx.fillStyle = '#ff00ff';
            ctx.fillText(displayText, 3, 2);
            ctx.fillStyle = '#00ffff';
            ctx.fillText(displayText, -3, -2);
          }

          ctx.globalAlpha = 1;
          ctx.restore();
        }

        if (onProgress) {
          const elapsed = Date.now() - startTime;
          const p = Math.min(100, (elapsed / totalDuration) * 100);
          onProgress(Math.round(p));
        }

        if (!video.paused && !video.ended) requestAnimationFrame(drawFrame);
      };

      await video.play();
      drawFrame();
    };

    video.onerror = () => {
      URL.revokeObjectURL(video.src);
      reject(new Error('Imeshindwa kupakia video. Faili huenda si sahihi.'));
    };
  });
}
