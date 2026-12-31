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
  startTime?: number;   // sekunde
  endTime?: number;     // sekunde
  speed?: number;       // 0.5, 1, 1.5, 2
  mute?: boolean;       // ondoa sauti
  watermark?: boolean;  // weka nembo ya VideoHub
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

  // Trim
  if (options.startTime !== undefined && options.endTime !== undefined) {
    args.push('-ss', String(options.startTime), '-to', String(options.endTime));
  }

  // Speed
  if (options.speed && options.speed !== 1) {
    args.push('-filter:v', `setpts=${1 / options.speed}*PTS`);
    if (!options.mute) {
      args.push('-filter:a', `atempo=${options.speed}`);
    }
  }

  // Mute
  if (options.mute) {
    args.push('-an');
  }

  // Watermark (kwa kutumia drawtext au overlay ya picha)
  // Kwa sasa tunatumia drawtext rahisi (bila picha)
  if (options.watermark) {
    args.push(
      '-vf',
      `drawtext=text='VideoHub':x=w-tw-20:y=20:fontsize=24:fontcolor=white@0.7:box=1:boxcolor=black@0.4:boxborderw=6`
    );
  }

  args.push('-c:v', 'libx264', '-preset', 'ultrafast', '-crf', '28', outputName);

  await ff.exec(args);

  const data = await ff.readFile(outputName);
  const blob = new Blob([data.slice().buffer as ArrayBuffer], { type: 'video/mp4' });

  // Safisha
  await ff.deleteFile(inputName);
  await ff.deleteFile(outputName);

  return blob;
}
