'use client';
import { useState, useRef, useEffect } from 'react';
import { Video, Upload, Scissors, Download, Camera, Square } from 'lucide-react';
import Link from 'next/link';

export default function StudioPage() {
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoUrl, setVideoUrl] = useState<string>('');
  const [recording, setRecording] = useState(false);
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
  const [chunks, setChunks] = useState<Blob[]>([]);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Kurekodi kwa kamera
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: true,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      const mr = new MediaRecorder(stream);
      setMediaRecorder(mr);
      const localChunks: Blob[] = [];
      mr.ondataavailable = (e) => {
        if (e.data.size > 0) localChunks.push(e.data);
      };
      mr.onstop = () => {
        const blob = new Blob(localChunks, { type: 'video/webm' });
        const file = new File([blob], 'recorded.webm', { type: 'video/webm' });
        setVideoFile(file);
        setVideoUrl(URL.createObjectURL(blob));
        if (streamRef.current) {
          streamRef.current.getTracks().forEach((t) => t.stop());
        }
      };
      mr.start();
      setRecording(true);
      setChunks(localChunks);
    } catch (e: any) {
      alert('Imeshindwa kufungua kamera: ' + e.message);
    }
  };

  const stopRecording = () => {
    if (mediaRecorder && mediaRecorder.state !== 'inactive') {
      mediaRecorder.stop();
      setRecording(false);
    }
  };

  // Kupakia faili la video
  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setVideoFile(f);
    setVideoUrl(URL.createObjectURL(f));
  };

  // Kupakua video
  const downloadVideo = () => {
    if (!videoUrl) return;
    const a = document.createElement('a');
    a.href = videoUrl;
    a.download = videoFile?.name || 'videohub-video.webm';
    a.click();
  };

  useEffect(() => {
    return () => {
      if (videoUrl) URL.revokeObjectURL(videoUrl);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, [videoUrl]);

  return (
    <div className="max-w-3xl mx-auto p-4 sm:p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">🎬 VideoHub Studio</h1>
        <Link href="/" className="text-sm text-gray-400 hover:text-white">Nyumbani</Link>
      </div>

      {/* Kicheza / Kamera */}
      <div className="aspect-video rounded-2xl overflow-hidden glass mb-4 bg-black">
        {videoUrl ? (
          <video
            src={videoUrl}
            controls
            className="w-full h-full"
          />
        ) : (
          <video
            ref={videoRef}
            className="w-full h-full object-cover"
            muted
            playsInline
          />
        )}
      </div>

      {/* Vitufe */}
      <div className="flex flex-wrap gap-2 mb-6">
        {!recording && !videoUrl && (
          <>
            <button
              onClick={startRecording}
              className="px-4 py-2.5 rounded-xl bg-red-500 hover:bg-red-600 text-sm font-medium flex items-center gap-2"
            >
              <Camera className="w-4 h-4" /> Rekodi
            </button>
            <label className="px-4 py-2.5 rounded-xl bg-indigo-500 hover:bg-indigo-600 text-sm font-medium flex items-center gap-2 cursor-pointer">
              <Upload className="w-4 h-4" /> Pakia Faili
              <input
                type="file"
                accept="video/*"
                onChange={onFileChange}
                className="hidden"
              />
            </label>
          </>
        )}

        {recording && (
          <button
            onClick={stopRecording}
            className="px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-sm font-medium flex items-center gap-2 animate-pulse"
          >
            <Square className="w-4 h-4" /> Simamisha
          </button>
        )}

        {videoUrl && (
          <>
            <button
              onClick={downloadVideo}
              className="px-4 py-2.5 rounded-xl bg-green-500 hover:bg-green-600 text-sm font-medium flex items-center gap-2"
            >
              <Download className="w-4 h-4" /> Pakua
            </button>
            <button
              onClick={() => {
                setVideoFile(null);
                setVideoUrl('');
              }}
              className="px-4 py-2.5 rounded-xl glass text-sm font-medium"
            >
              Futa
            </button>
          </>
        )}
      </div>

      {/* Maelezo */}
      <div className="glass rounded-2xl p-4 text-sm text-gray-400">
        <p className="font-semibold text-white mb-2">📌 Maelekezo:</p>
        <ul className="list-disc list-inside space-y-1">
          <li>Bonyeza <strong>Rekodi</strong> kurekodi video kwa kamera ya simu.</li>
          <li>Au bonyeza <strong>Pakia Faili</strong> kuchagua video iliyopo kwenye simu.</li>
          <li>Baada ya kurekodi, unaweza <strong>kupakua</strong> video kwenye simu yako.</li>
          <li><em>Hatua inayofuata:</em> Kuweka watermark ya VideoHub na kukata (trim).</li>
          <li><em>Hatua inayofuata:</em> Kupakia moja kwa moja kwenye YouTube.</li>
        </ul>
      </div>
    </div>
  );
}
