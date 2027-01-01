export type CanvasEditOptions = {
  startTime?: number;
  endTime?: number;
  speed?: number;
  mute?: boolean;
  watermark?: boolean;
  filter?: 'none' | 'bw' | 'sepia' | 'vivid' | 'cold' | 'warm' | 'vintage';
  text?: string;
  textColor?: string;
  textSize?: number;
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
    let audioStream: MediaStream | null = null;

    video.onloadedmetadata = async () => {
      const start = options.startTime ?? 0;
      const end = options.endTime ?? video.duration;
      const totalDuration = end - start;

      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;

      const stream = canvas.captureStream(30);

      // Sauti (kama haijazimwa)
      if (!options.mute) {
        try {
          audioCtx = new AudioContext();
          const source = audioCtx.createMediaElementSource(video);
          const dest = audioCtx.createMediaStreamDestination();
          source.connect(dest);
          audioStream = dest.stream;
          audioStream.getAudioTracks().forEach((t) => stream.addTrack(t));
        } catch {}
      }

      const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
        ? 'video/webm;codecs=vp9'
        : 'video/webm';

      mediaRecorder = new MediaRecorder(stream, {
        mimeType,
        videoBitsPerSecond: 2500000,
      });

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'video/webm' });
        if (audioCtx) audioCtx.close();
        URL.revokeObjectURL(video.src);
        resolve(blob);
      };

      video.currentTime = start;
      await new Promise((r) => (video.onseeked = r));
      video.playbackRate = options.speed ?? 1;

      // Weka filter kwenye video (kwa Canvas tunatumia ctx.filter)
      ctx.filter = CSS_FILTERS[options.filter || 'none'];

      const drawFrame = () => {
        if (video.currentTime >= end) {
          mediaRecorder.stop();
          return;
        }
        ctx.filter = CSS_FILTERS[options.filter || 'none'];
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

        // Watermark
        if (options.watermark) {
          ctx.save();
          ctx.filter = 'none';
          ctx.font = 'bold 24px sans-serif';
          ctx.fillStyle = 'rgba(0,0,0,0.4)';
          const text = 'VideoHub';
          const tw = ctx.measureText(text).width;
          ctx.fillRect(canvas.width - tw - 40, 14, tw + 24, 34);
          ctx.fillStyle = 'rgba(255,255,255,0.85)';
          ctx.fillText(text, canvas.width - tw - 28, 40);
          ctx.restore();
        }

        // Maandishi
        if (options.text && options.text.trim()) {
          ctx.save();
          ctx.filter = 'none';
          ctx.font = `bold ${options.textSize ?? 48}px sans-serif`;
          ctx.fillStyle = options.textColor ?? 'white';
          ctx.textAlign = 'center';
          ctx.strokeStyle = 'rgba(0,0,0,0.7)';
          ctx.lineWidth = 6;
          const y = canvas.height - 50;
          ctx.strokeText(options.text, canvas.width / 2, y);
          ctx.fillText(options.text, canvas.width / 2, y);
          ctx.restore();
        }

        // Progress
        if (onProgress) {
          const p = Math.min(100, ((video.currentTime - start) / totalDuration) * 100);
          onProgress(Math.round(p));
        }

        if (!video.paused && !video.ended) {
          requestAnimationFrame(drawFrame);
        }
      };

      mediaRecorder.start();
      await video.play();
      drawFrame();
    };

    video.onerror = () => {
      URL.revokeObjectURL(video.src);
      reject(new Error('Imeshindwa kupakia video. Faili huenda si sahihi.'));
    };
  });
}
