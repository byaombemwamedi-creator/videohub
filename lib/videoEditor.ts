import { FFmpeg } from '@ffmpeg/ffmpeg';
import { fetchFile, toBlobURL } from '@ffmpeg/util';

let ffmpeg: FFmpeg | null = null;

export async function getFFmpeg(): Promise<FFmpeg> {
  if (ffmpeg) return ffmpeg;
  ffmpeg = new FFmpeg();
  const baseURL = 'https://unpkg.com/@ffmpeg/core@0.12.6/dist/umd';
  await ffmpeg.load({
    coreURL: await toBlobURL(`${baseURL}/ffmpeg-core.js`, 'text/javascript'),
    wasmURL: await toBlobURL(`${baseURL}/ffmpeg-core.wasm`, 'application/wasm'),
  });
  return ffmpeg;
}

export type EditOptions = {
  startTime?: number;
  endTime?: number;
  speed?: number;
  mute?: boolean;
  watermark?: boolean;
};

export async function editVideo(
  inputFile: File,
  options: EditOptions,
  onProgress?: (p: number) => void
): Promise<Blob> {
  const ff = await getFFmpeg();
  if (onProgress) ff.on('progress', ({ progress }) => onProgress(progress));

  const inputName = 'input' + (inputFile.name.match(/\.[^.]+$/)?.[0] || '.mp4');
  const outputName = 'output.mp4';
  await ff.writeFile(inputName, await fetchFile(inputFile));

  const args: string[] = ['-i', inputName];

  if (options.startTime !== undefined && options.endTime !== undefined) {
    args.push('-ss', String(options.startTime), '-to', String(options.endTime));
  }

  if (options.speed && options.speed !== 1) {
    args.push('-filter:v', `setpts=${1 / options.speed}*PTS`);
    if (!options.mute) args.push('-filter:a', `atempo=${options.speed}`);
  }

  if (options.mute) args.push('-an');

  if (options.watermark) {
    args.push('-vf', `drawtext=text='VideoHub':x=w-tw-20:y=20:fontsize=24:fontcolor=white@0.7:box=1:boxcolor=black@0.4:boxborderw=6`);
  }

  args.push('-c:v', 'libx264', '-preset', 'ultrafast', '-crf', '28', outputName);
  await ff.exec(args);

  const data = await ff.readFile(outputName);

  // Suluhisho salama kwa TypeScript: tengeneza ArrayBuffer mpya
  let buffer: ArrayBuffer;
  if (data instanceof Uint8Array) {
    buffer = new ArrayBuffer(data.byteLength);
    new Uint8Array(buffer).set(data);
  } else {
    buffer = data as unknown as ArrayBuffer;
  }

  const blob = new Blob([buffer], { type: 'video/mp4' });
  await ff.deleteFile(inputName);
  await ff.deleteFile(outputName);
  return blob;
}
