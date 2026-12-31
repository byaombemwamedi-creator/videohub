'use client';
import { useState, useRef, useEffect } from 'react';
import { Upload, Download, Camera, Square, Scissors, Volume2, VolumeX, Gauge, Stamp, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { editVideo, EditOptions } from '@/lib/videoEditor';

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
  const [speed, setSpeed] = useState(1);
  const [mute, setMute] = useState(false);
  const [watermark, setWatermark] = useState(true);

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Kurekodi
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' }, audio: true,
      });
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
      setEndTime(d);
    }
  };

  const applyEdit = async () => {
    if (!videoFile) return;
    setProcessing(true);
    setProgress(0);
    try {
      const opts: EditOptions = {
        startTime: startTime > 0 ? startTime : undefined,
        endTime: endTime > 0 && endTime < duration ? endTime : undefined,
        speed,
        mute,
        watermark,
      };
      const blob = await editVideo(videoFile, opts, (p) => setProgress(Math.round(p * 100)));
      const file = new File([blob], 'edited.mp4', { type: 'video/mp4' });
      setVideoFile(file);
      setVideoUrl(URL.createObjectURL(blob));
    } catch (e: any) { alert('Imeshindwa kuhariri: ' + e.message); }
    setProcessing(false);
  };

  const downloadVideo = () => {
    if (!videoUrl) return;
    const a = document.createElement('a');
    a.href = videoUrl;
    a.download = videoFile?.name || 'videohub-video.mp4';
    a.click();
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
        <h1 className="text-2xl font-bold">🎬 VideoHub Studio</h1>
        <Link href="/" className="text-sm text-gray-400 hover:text-white">Nyumbani</Link>
      </div>

      <div className="aspect-video rounded-2xl overflow-hidden glass mb-4 bg-black">
        {videoUrl ? (
          <video ref={videoRef} src={videoUrl} controls onLoadedMetadata={onVideoLoaded} className="w-full h-full" />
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
          </>
        )}
        {recording && (
          <button onClick={stopRecording} className="px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-sm font-medium flex items-center gap-2 animate-pulse">
            <Square className="w-4 h-4" /> Simamisha
          </button>
        )}
      </div>

      {videoUrl && !processing && (
        <div className="glass rounded-2xl p-4 mb-4">
          <h2 className="font-semibold mb-3 flex items-center gap-2"><Scissors className="w-4 h-4" /> Hariri Video</h2>

          <div className="grid grid-cols-2 gap-3 mb-3">
            <label className="text-sm">
              Mwanzo (sekunde)
              <input type="number" min={0} max={duration} value={startTime}
                onChange={(e) => setStartTime(Number(e.target.value))}
                className="w-full mt-1 px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-sm" />
            </label>
            <label className="text-sm">
              Mwisho (sekunde)
              <input type="number" min={0} max={duration} value={endTime}
                onChange={(e) => setEndTime(Number(e.target.value))}
                className="w-full mt-1 px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-sm" />
            </label>
          </div>

          <div className="grid grid-cols-3 gap-2 mb-4">
            <button onClick={() => setSpeed(speed === 1 ? 0.5 : 0.5)} className="px-3 py-2 rounded-xl glass text-sm">0.5x</button>
            <button onClick={() => setSpeed(1)} className="px-3 py-2 rounded-xl glass text-sm">1x</button>
            <button onClick={() => setSpeed(2)} className="px-3 py-2 rounded-xl glass text-sm">2x</button>
          </div>

          <div className="flex flex-wrap gap-2 mb-4">
            <button onClick={() => setMute(!mute)} className={`px-3 py-2 rounded-xl text-sm flex items-center gap-1 ${mute ? 'bg-indigo-500' : 'glass'}`}>
              {mute ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />} {mute ? 'Sauti Imezimwa' : 'Sauti Ipo'}
            </button>
            <button onClick={() => setWatermark(!watermark)} className={`px-3 py-2 rounded-xl text-sm flex items-center gap-1 ${watermark ? 'bg-indigo-500' : 'glass'}`}>
              <Stamp className="w-4 h-4" /> Watermark
            </button>
          </div>

          <div className="flex gap-2">
            <button onClick={applyEdit} className="px-4 py-2.5 rounded-xl bg-indigo-500 hover:bg-indigo-600 text-sm font-medium flex items-center gap-2">
              <Gauge className="w-4 h-4" /> Tumia Mabadiliko
            </button>
            <button onClick={downloadVideo} className="px-4 py-2.5 rounded-xl bg-green-500 hover:bg-green-600 text-sm font-medium flex items-center gap-2">
              <Download className="w-4 h-4" /> Pakua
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
