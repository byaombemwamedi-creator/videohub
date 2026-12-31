import { FFmpeg, FFFSType } from '@ffmpeg/ffmpeg';
import { toBlobURL } from '@ffmpeg/util';

let ffmpeg: FFmpeg | null = null;

export async function getFFmpeg(): Promise<FFmpeg> {
  if (ffmpeg) return ffmpeg;
  ffmpeg = new FFmpeg();
  const baseURL = 'https://unpkg.com/@ffmpeg/core@0.12.6/dist/umd';
  await ffmpeg.load({
    coreURL: await toBlobURL(`${baseURL}/ffmpeg-core.js`, 'text/javascript'),
    wasmURL: await toBlobURL(`${baseURL}/ffmpeg-core.wasm`, 'application/wasm'),
    log: true,
  });
  return ffmpeg;
}

export type EditOptions = {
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

export async function editVideo(
  inputFile: File,
  options: EditOptions,
  onProgress?: (p: number) => void
): Promise<Blob> {
  const ff = await getFFmpeg();
  if (onProgress) ff.on('progress', ({ progress }) => onProgress(progress));

  const inputName = 'input' + (inputFile.name.match(/\.[^.]+$/)?.[0] || '.mp4');
  const renamed = new File([inputFile], inputName, { type: inputFile.type });

  await ff.createDir('/input');
  await ff.mount(FFFSType.WORKERFS, { files: [renamed] }, '/input');

  const inputPath = '/input/' + inputName;
  const outputPath = '/output.mp4';

  const args: string[] = ['-i', inputPath];

  if (options.startTime !== undefined && options.endTime !== undefined) {
    args.push('-ss', String(options.startTime), '-to', String(options.endTime));
  }

  const vFilters: string[] = [];
  if (options.speed && options.speed !== 1) vFilters.push(`setpts=${1 / options.speed}*PTS`);

  if (options.filter === 'bw') vFilters.push('hue=s=0');
  else if (options.filter === 'sepia') vFilters.push('colorchannelmixer=.393:.769:.189:0:.349:.686:.168:0:.272:.534:.131');
  else if (options.filter === 'vivid') vFilters.push('eq=saturation=1.5:contrast=1.1');
  else if (options.filter === 'cold') vFilters.push('colorbalance=rs=-0.1:bs=0.1');
  else if (options.filter === 'warm') vFilters.push('colorbalance=rs=0.1:bs=-0.1');
  else if (options.filter === 'vintage') vFilters.push('curves=vintage');

  if (options.watermark) {
    vFilters.push(`drawtext=text='VideoHub':x=w-tw-20:y=20:fontsize=24:fontcolor=white@0.7:box=1:boxcolor=black@0.4:boxborderw=6`);
  }

  if (options.text && options.text.trim()) {
    const color = options.textColor || 'white';
    const size = options.textSize || 48;
    const cleanText = options.text.replace(/'/g, "\\'").replace(/:/g, '\\:');
    vFilters.push(`drawtext=text='${cleanText}':x=(w-text_w)/2:y=h-th-40:fontsize=${size}:fontcolor=${color}:box=1:boxcolor=black@0.5:boxborderw=8`);
  }

  if (vFilters.length > 0) args.push('-vf', vFilters.join(','));

  if (options.mute) args.push('-an');
  else if (options.speed && options.speed !== 1) args.push('-filter:a', `atempo=${options.speed}`);

  args.push('-c:v', 'libx264', '-preset', 'ultrafast', '-crf', '28', outputPath);

  // Timeout ya sekunde 60
  const timeout = setTimeout(() => {
    ff.terminate();
    ffmpeg = null;
    if (onProgress) onProgress(-1);
  }, 60000);

  await ff.exec(args);
  clearTimeout(timeout);

  const data = await ff.readFile(outputPath);

  let buffer: ArrayBuffer;
  if (data instanceof Uint8Array) {
    buffer = new ArrayBuffer(data.byteLength);
    new Uint8Array(buffer).set(data);
  } else {
    buffer = data as unknown as ArrayBuffer;
  }

  const blob = new Blob([buffer], { type: 'video/mp4' });

  await ff.unmount('/input').catch(() => {});
  await ff.deleteDir('/input').catch(() => {});
  await ff.deleteFile(outputPath).catch(() => {});

  return blob;
}
