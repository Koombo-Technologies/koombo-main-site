"use client";

import { useState } from "react";

export type VideoType = "product" | "discovery";

type Props = {
  photos: File[];
  title: string;
  videoType: VideoType;
  onTypeChange: (type: VideoType) => void;
  onAddPhotos: () => void;
  onUpload: () => void;
  onVideo: (file: File) => void;
};

const TYPES = [
  { id: "product", name: "Product video", hint: "Show the item up close" },
  { id: "discovery", name: "Discovery video", hint: "A short clip that helps buyers find your shop" },
] as const;

const SECONDS = 3; // per photo

async function makeVideo(photos: File[], title: string, onProgress: (p: number) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = 720;
  canvas.height = 1280;
  const ctx = canvas.getContext("2d");
  const mime = ["video/mp4", "video/webm"].find(
    (type) => typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported(type)
  );
  if (!ctx || !mime || !canvas.captureStream) {
    throw new Error("This browser can't make videos. Upload a video instead.");
  }

  const images = await Promise.all(photos.map((photo) => createImageBitmap(photo)));
  const stream = canvas.captureStream(30);
  const recorder = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 4_000_000 });
  const chunks: Blob[] = [];
  recorder.ondataavailable = (event) => chunks.push(event.data);
  const stopped = new Promise((resolve) => (recorder.onstop = resolve));
  const total = images.length * SECONDS * 1000;

  const draw = (elapsed: number) => {
    const index = Math.min(images.length - 1, Math.floor(elapsed / (SECONDS * 1000)));
    const t = elapsed / (SECONDS * 1000) - index; // 0 to 1 within this photo
    const image = images[index];
    const scale = Math.min(720 / image.width, 1280 / image.height) * (1 + 0.08 * t);
    const w = image.width * scale;
    const h = image.height * scale;

    ctx.globalAlpha = 1;
    ctx.fillStyle = "#35116F";
    ctx.fillRect(0, 0, 720, 1280);
    ctx.globalAlpha = Math.min(1, 0.2 + t * 4); // fade in
    ctx.drawImage(image, (720 - w) / 2, (1280 - h) / 2, w, h);
    ctx.globalAlpha = 1;

    if (title.trim()) {
      ctx.fillStyle = "rgba(36,19,63,0.8)";
      ctx.fillRect(0, 1100, 720, 110);
      ctx.fillStyle = "#fff";
      ctx.font = "bold 40px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(title.trim(), 360, 1170, 660);
    }
  };

  draw(0);
  recorder.start();
  const start = performance.now();
  await new Promise<void>((resolve) => {
    const frame = (now: number) => {
      const elapsed = Math.max(0, now - start);
      draw(Math.min(elapsed, total - 1));
      onProgress(Math.min(100, Math.round((elapsed / total) * 100)));
      if (elapsed < total) requestAnimationFrame(frame);
      else resolve();
    };
    requestAnimationFrame(frame);
  });
  recorder.stop();
  await stopped;
  stream.getTracks().forEach((track) => track.stop());
  images.forEach((image) => image.close());

  const extension = mime === "video/mp4" ? "mp4" : "webm";
  return new File(chunks, `photo-video.${extension}`, { type: mime });
}

export default function VideoStudio(props: Props) {
  const { photos, title, videoType, onTypeChange, onAddPhotos, onUpload, onVideo } = props;
  const [progress, setProgress] = useState<number | null>(null);
  const [problem, setProblem] = useState("");

  async function create() {
    setProblem("");
    setProgress(0);
    try {
      onVideo(await makeVideo(photos, title, setProgress));
    } catch (cause) {
      setProblem(cause instanceof Error ? cause.message : "Could not make the video.");
    } finally {
      setProgress(null);
    }
  }

  return (
    <div className="mb-3 space-y-3">
      <div className="grid grid-cols-2 gap-2">
        {TYPES.map((type) => (
          <button
            key={type.id}
            type="button"
            aria-pressed={videoType === type.id}
            onClick={() => onTypeChange(type.id)}
            className={`rounded-xl border-2 p-3 text-left ${videoType === type.id ? "border-[#5420A8] bg-[#F1EBFA]" : "border-[#EEE7F8]"}`}
          >
            <span className="block text-sm font-extrabold text-[#5420A8]">{type.name}</span>
            <span className="mt-1 block text-xs text-[#746783]">{type.hint}</span>
          </button>
        ))}
      </div>

      <button type="button" onClick={onUpload} disabled={progress !== null} className="h-12 w-full rounded-xl bg-[#5420A8] text-sm font-extrabold text-white disabled:opacity-40">
        Upload a video (up to 50 MB)
      </button>

      <div className="rounded-xl bg-[#F5F1FA] p-3">
        <p className="text-sm font-extrabold">No video? Make one from photos</p>
        <p className="mt-1 text-xs text-[#746783]">
          {photos.length
            ? `${photos.length} photo${photos.length > 1 ? "s" : ""}, about ${photos.length * SECONDS} seconds. Keep this screen open while it's made.`
            : "Add up to 5 product photos to start."}
        </p>
        <div className="mt-3 flex gap-2">
          {photos.length < 5 && (
            <button type="button" onClick={onAddPhotos} disabled={progress !== null} className="h-11 flex-1 rounded-lg border border-[#CFC0E8] bg-white text-sm font-bold text-[#5420A8]">
              Add photos
            </button>
          )}
          <button type="button" onClick={create} disabled={!photos.length || progress !== null} className="h-11 flex-1 rounded-lg bg-[#35116F] text-sm font-bold text-white disabled:opacity-40">
            {progress === null ? "Make short video" : `Making ${progress}%`}
          </button>
        </div>
        {problem && <p role="alert" className="mt-2 text-sm text-red-700">{problem}</p>}
      </div>
    </div>
  );
}