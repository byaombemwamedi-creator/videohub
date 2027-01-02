export type AspectRatio = '16:9' | '9:16' | '1:1' | '4:5' | '4:3';

export type TextAnimation = 'none' | 'fade' | 'slide' | 'zoom' | 'bounce';

export type CanvasEditOptions = {
  startTime?: number;
  endTime?: number;
  cutStart?: number;   // sehemu ya kati ya kukata (hiari)
  cutEnd?: number;
  speed?: number;
  audioSpeed?: number;
  mute?: boolean;
  watermark?: boolean;
  filter?: 'none' | 'bw' | 'sepia' | 'vivid' | 'cold' | 'warm' | 'vintage';
  text?: string;
  textColor?: string;
  textSize?: number;
  textAnimation?: TextAnimation;
  aspectRatio?: AspectRatio;
  intro?: boolean;
  outro?: boolean;
  template?: 'none' | 'habari' | 'muziki' | 'elimu' | 'vichekesho' | 'michezo' | 'teknolojia';
  bgMusic?: File | null;
  bgColor?: string;
  zoom?: number; // 1 = normal, 1.5 = kukuza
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

function getDimensions(videoW: number, videoH: number, ratio: AspectRatio): { w: number; h: number } {
  const short = Math.min(videoW, videoH);
  switch (ratio) {
    case '9:16': return { w: Math.round(short * 0.5625), h: short };
    case '1:1': return { w: short, h: short };
    case '4:5': return { w: Math.round(short * 0.8), h: short };
    case '4:3': return { w: short, h: Math.round(short * 0.75) };
    case '16:9':
    default: return { w: Math.round(short * 1.777), h: short };
  }
}

export async function editVideoCanvas(
  inputFile: File,
  options: CanvasEditOptions,
  onProgress?: (p: number) => void
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const video = document.createElement('video');
    video.src = URL.createObjectURL(inputFile);
    video.muted = true;
    video.playsInline = true;
    video.crossOrigin = 'anonymous';

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d')!;

    let mediaRecorder: MediaRecorder;
    const chunks: Blob[] = [];
    let audioCtx: AudioContext | null = null;

    const template = TEMPLATES[options.template || 'none'];
    const introDuration = options.intro ? 2000 : 0;
    const outroDuration = options.outro ? 2000 : 0;

    video.onloadedmetadata = async () => {
      const start = options.startTime ?? 0;
      const end = options.endTime ?? video.duration;
      const cutS = options.cutStart;
      const cutE = options.cutEnd;
      const totalDuration = (end - start) * 1000 + introDuration + outroDuration;

      const dims = getDimensions(video.videoWidth, video.videoHeight, options.aspectRatio || '16:9');
      canvas.width = dims.w;
      canvas.height = dims.h;

      const stream = canvas.captureStream(30);

      if (!options.mute) {
        try {
          audioCtx = new AudioContext();
          const source = audioCtx.createMediaElementSource(video);
          const dest = audioCtx.createMediaStreamDestination();
          source.connect(dest);
          dest.stream.getAudioTracks().forEach((t) => stream.addTrack(t));
        } catch {}
      }

      let bgAudio: HTMLAudioElement | null = null;
      if (options.bgMusic && audioCtx) {
        bgAudio = new Audio(URL.createObjectURL(options.bgMusic));
        bgAudio.loop = true;
        const bgSource = audioCtx.createMediaElementSource(bgAudio);
        const bgDest = audioCtx.createMediaStreamDestination();
        bgSource.connect(bgDest);
        bgDest.stream.getAudioTracks().forEach((t) => stream.addTrack(t));
      }

      const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
        ? 'video/webm;codecs=vp9'
        : 'video/webm';

      mediaRecorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 2500000 });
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
        // Jaza nyuma kwa rangi
        ctx.fillStyle = options.bgColor || template.color;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        // Chora video katikati na kuiweka ndani (cover)
        const zoom = options.zoom || 1;
        const scale = Math.max(canvas.width / video.videoWidth, canvas.height / video.videoHeight) * zoom;
        const dw = video.videoWidth * scale;
        const dh = video.videoHeight * scale;
        const dx = (canvas.width - dw) / 2;
        const dy = (canvas.height - dh) / 2;
        ctx.drawImage(video, dx, dy, dw, dh);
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
            ctx.font = `bold ${Math.floor(canvas.height / 8)}px sans-serif`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.globalAlpha = p;
            ctx.fillText('VideoHub', canvas.width / 2, canvas.height / 2 - 30);
            ctx.font = `bold ${Math.floor(canvas.height / 16)}px sans-serif`;
            ctx.fillStyle = 'white';
            ctx.fillText(template.label || 'Original', canvas.width / 2, canvas.height / 2 + 60);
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
      video.playbackRate = options.speed ?? 1;
      if (bgAudio) bgAudio.play().catch(() => {});

      const textStart = Date.now();
      const textAnimDuration = 1000;

      const drawFrame = () => {
        if (video.currentTime >= end) {
          if (options.outro) {
            const outroEnd = Date.now() + outroDuration;
            const drawOutro = () => {
              const now = Date.now();
              const p = Math.min(1, (now - (outroEnd - outroDuration)) / outroDuration);
              ctx.fillStyle = template.color;
              ctx.fillRect(0, 0, canvas.width, canvas.height);
              ctx.fillStyle = template.accent;
              ctx.font = `bold ${Math.floor(canvas.height / 8)}px sans-serif`;
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              ctx.globalAlpha = p;
              ctx.fillText('VideoHub', canvas.width / 2, canvas.height / 2 - 40);
              ctx.font = `${Math.floor(canvas.height / 20)}px sans-serif`;
              ctx.fillStyle = 'white';
              ctx.fillText('Tazama zaidi kwenye VideoHub', canvas.width / 2, canvas.height / 2 + 40);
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

        // Ruka sehemu iliyokatwa
        if (cutS !== undefined && cutE !== undefined && video.currentTime >= cutS && video.currentTime < cutE) {
          video.currentTime = cutE;
          requestAnimationFrame(drawFrame);
          return;
        }

        ctx.filter = CSS_FILTERS[options.filter || 'none'];
        drawCover();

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

        if (options.text && options.text.trim()) {
          ctx.save();
          ctx.filter = 'none';
          const elapsed = Date.now() - textStart;
          const tp = Math.min(1, elapsed / textAnimDuration);
          const anim = options.textAnimation || 'none';

          let tx = canvas.width / 2;
          let ty = canvas.height - 50;
          let alpha = 1;
          let scale = 1;

          if (anim === 'fade') alpha = tp;
          else if (anim === 'slide') ty = canvas.height - 50 + (1 - tp) * 200;
          else if (anim === 'zoom') scale = 0.5 + tp * 0.5;
          else if (anim === 'bounce') ty = canvas.height - 50 - Math.abs(Math.sin(tp * Math.PI)) * 40;

          ctx.font = `bold ${(options.textSize ?? 48) * scale}px sans-serif`;
          ctx.fillStyle = options.textColor ?? 'white';
          ctx.textAlign = 'center';
          ctx.strokeStyle = 'rgba(0,0,0,0.7)';
          ctx.lineWidth = 6;
          ctx.globalAlpha = alpha;
          ctx.strokeText(options.text, tx, ty);
          ctx.fillText(options.text, tx, ty);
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
