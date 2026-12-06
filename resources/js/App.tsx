import { useEffect, useRef, useState, type FormEvent, type RefObject } from "react";
import Hls from "hls.js";
import { SF_SYMBOLS } from "./sfSymbols";

type IconName = keyof typeof SF_SYMBOLS;

type CameraItem = {
  id: string;
  name: string;
  location: string;
  sourceUrl: string;
  streamUrl: string;
  code: string;
  recorded: string;
  sdCard: string;
  online: boolean;
  lastSeen: string;
};

type ActivityItem = {
  id: string;
  icon: IconName;
  title: string;
  detail: string;
  camera: string;
  time: string;
  type: "sistem" | "catatan";
  color: string;
};

function Icon({
  name,
  size = 18,
  className = "",
}: {
  name: IconName;
  size?: number;
  className?: string;
}) {
  const glyph = SF_SYMBOLS[name];
  return (
    <svg
      width={size}
      height={size}
      viewBox={glyph.viewBox}
      fill="currentColor"
      className={`inline-block shrink-0 ${className}`}
      aria-hidden="true"
    >
      <path d={glyph.d} />
    </svg>
  );
}

const navItems: { label: string; icon: IconName }[] = [
  { label: "Beranda", icon: "grid" },
  { label: "Rekaman", icon: "history" },
  { label: "Notifikasi", icon: "bell" },
];

// Data contoh: sesuaikan dengan titik pemasangan resmi dan kejadian asli dari NVR.
const initialCameras: CameraItem[] = [
  {
    id: "cam-1",
    name: "Terusan Buah Batu 2",
    location: "Bandung • Jalur Terusan Buah Batu",
    sourceUrl: "https://pelindung.bandung.go.id:3443/video/HIKSVISION/TerusanBuahBatudua.m3u8",
    streamUrl: "/cctv-dvr/cam-1/live.m3u8",
    code: "Kamera 1",
    recorded: "8 jam 42 menit",
    sdCard: "Aktif (Cadangan Lokal)",
    online: true,
    lastSeen: "Baru saja",
  },
  {
    id: "cam-2",
    name: "Terusan Buah Batu 1",
    location: "Bandung • Simpang Buah Batu",
    sourceUrl: "https://pelindung.bandung.go.id:3443/video/HIKSVISION/Terbuahbatu.m3u8",
    streamUrl: "/cctv-dvr/cam-2/live.m3u8",
    code: "Kamera 2",
    recorded: "10 jam 00 menit",
    sdCard: "Aktif (Cadangan Lokal)",
    online: true,
    lastSeen: "Baru saja",
  },
];

const initialActivities: ActivityItem[] = [
  {
    id: "act-1",
    icon: "person",
    title: "Gerakan terdeteksi",
    detail: "Terusan Buah Batu 2",
    camera: "Terusan Buah Batu 2",
    time: "10:42",
    type: "sistem",
    color: "bg-[#FACC15]/20 text-[#854D0E] dark:bg-[#EAB308]/20 dark:text-[#FACC15]",
  },
  {
    id: "act-2",
    icon: "car",
    title: "Kendaraan melintas",
    detail: "Terusan Buah Batu 1",
    camera: "Terusan Buah Batu 1",
    time: "10:38",
    type: "sistem",
    color: "bg-[#15803D]/12 text-[#064E3B] dark:bg-[#15803D]/25 dark:text-emerald-300",
  },
  {
    id: "act-3",
    icon: "shield",
    title: "Sistem normal",
    detail: "NVR Desa Cipetir",
    camera: "Semua",
    time: "09:30",
    type: "sistem",
    color: "bg-[#111827]/8 text-[#111827] dark:bg-white/10 dark:text-slate-200",
  },
];

type DvrCamStatus = {
  durationSec: number;
  maxSec: number;
  segmentCount: number;
  startTime: number | null;
  endTime: number | null;
};

function formatDurationMMSS(seconds: number) {
  const s = Math.max(0, Math.floor(seconds));
  const mm = String(Math.floor(s / 60)).padStart(2, "0");
  const ss = String(s % 60).padStart(2, "0");
  return `${mm}:${ss}`;
}

function formatDurationReadable(seconds: number) {
  const s = Math.max(0, Math.floor(seconds));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  if (m === 0) return `${rem} detik`;
  return `${m} menit ${rem} detik`;
}

function formatClockWib(timestampMs: number) {
  const d = new Date(timestampMs);
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  const ss = String(d.getSeconds()).padStart(2, "0");
  return `${hh}:${mm}:${ss}`;
}

type CameraSettings = {
  quality: string;
  recordingMode: string;
  motionDetection: boolean;
  nightVision: boolean;
  motionSensitivity: number;
};

const initialCameraSettings: Record<string, CameraSettings> = {
  "cam-1": {
    quality: "1080p",
    recordingMode: "Rekam 24 jam",
    motionDetection: true,
    nightVision: false,
    motionSensitivity: 70,
  },
  "cam-2": {
    quality: "1080p",
    recordingMode: "Rekam 24 jam",
    motionDetection: true,
    nightVision: true,
    motionSensitivity: 60,
  },
};

function getDateOffset(daysAgo: number) {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function formatDateIndonesian(isoDate: string) {
  const [y, m, d] = isoDate.split("-").map(Number);
  if (!y || !m || !d) return isoDate;
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(y, m - 1, d));
}

function qualityShortLabel(q: string) {
  if (q === "720p") return "HD 720p";
  if (q === "4K") return "4K";
  return "Full HD";
}

function downloadImageFile(image: string, prefix: string, cameraName: string) {
  const link = document.createElement("a");
  link.href = image;
  link.download = `${prefix}-${cameraName.toLowerCase().replace(/ /g, "-")}.png`;
  link.click();
}

function captureVideoDataUrl(video: HTMLVideoElement | null, maxWidth = 0): string | null {
  if (!video || video.readyState < 2 || video.videoWidth <= 0) return null;
  try {
    const scale = maxWidth > 0 && video.videoWidth > maxWidth ? maxWidth / video.videoWidth : 1;
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(video.videoWidth * scale);
    canvas.height = Math.round(video.videoHeight * scale);
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    return maxWidth > 0 ? canvas.toDataURL("image/jpeg", 0.78) : canvas.toDataURL("image/png");
  } catch {
    return null;
  }
}

function captureVideoSnapshot(
  video: HTMLVideoElement | null,
  fallbackThumb: string | undefined,
  prefix: string,
  cameraName: string,
): boolean {
  const dataUrl = captureVideoDataUrl(video) || fallbackThumb;
  if (!dataUrl) return false;
  downloadImageFile(dataUrl, prefix, cameraName);
  return true;
}

function CameraThumb({
  src,
  className = "h-12 w-16",
}: {
  src?: string;
  className?: string;
}) {
  if (src) {
    return (
      <img
        src={src}
        alt=""
        width={160}
        height={90}
        className={`${className} shrink-0 rounded-lg border border-slate-200/80 bg-[#111827] object-cover dark:border-white/10`}
      />
    );
  }
  return (
    <div
      className={`${className} flex shrink-0 items-center justify-center rounded-lg border border-slate-200/80 bg-[#064E3B]/10 text-[#064E3B] dark:border-white/10 dark:bg-[#064E3B]/35 dark:text-[#FACC15]`}
      aria-hidden="true"
    >
      <Icon name="cctv" size={20} />
    </div>
  );
}

function HlsVideo({
  src,
  paused = false,
  videoRef,
  onStreamError,
  onDimensions,
  onThumbnail,
  className = "",
}: {
  src: string;
  paused?: boolean;
  videoRef: RefObject<HTMLVideoElement | null>;
  onStreamError?: () => void;
  onDimensions?: (width: number, height: number) => void;
  onThumbnail?: (dataUrl: string) => void;
  className?: string;
}) {
  const [loading, setLoading] = useState(true);
  const capturedRef = useRef(false);

  useEffect(() => {
    capturedRef.current = false;
  }, [src]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    setLoading(true);
    let hls: Hls | null = null;

    if (Hls.isSupported()) {
      hls = new Hls({ lowLatencyMode: true, enableWorker: true });
      hls.loadSource(src);
      hls.attachMedia(video);
      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        if (!paused) {
          video.play().catch(() => {});
        }
      });
      hls.on(Hls.Events.ERROR, (_event, data) => {
        if (data.fatal) {
          if (data.type === Hls.ErrorTypes.NETWORK_ERROR) {
            hls?.startLoad();
          } else if (data.type === Hls.ErrorTypes.MEDIA_ERROR) {
            hls?.recoverMediaError();
          } else {
            onStreamError?.();
          }
        }
      });
    } else if (video.canPlayType("application/vnd.apple.mpegurl")) {
      video.src = src;
      if (!paused) {
        video.play().catch(() => {});
      }
    } else {
      onStreamError?.();
    }

    return () => {
      hls?.destroy();
    };
  }, [src]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (paused) {
      video.pause();
    } else {
      video.play().catch(() => {});
    }
  }, [paused]);

  return (
    <>
      <video
        ref={videoRef}
        muted
        playsInline
        autoPlay
        width={1280}
        height={720}
        onLoadedMetadata={(event) => {
          const v = event.currentTarget;
          if (v.videoWidth > 0 && v.videoHeight > 0) {
            onDimensions?.(v.videoWidth, v.videoHeight);
          }
        }}
        onPlaying={(event) => {
          setLoading(false);
          if (!capturedRef.current && onThumbnail) {
            const thumb = captureVideoDataUrl(event.currentTarget, 360);
            if (thumb) {
              capturedRef.current = true;
              onThumbnail(thumb);
            }
          }
        }}
        onLoadedData={() => setLoading(false)}
        className={`h-full w-full object-contain ${className}`}
      />
      {loading && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/45">
          <span className="rounded-lg bg-black/75 px-3.5 py-2 text-xs font-bold text-white">
            Menghubungkan siaran langsung...
          </span>
        </div>
      )}
    </>
  );
}

function CameraCard({
  camera,
  quality,
  reconnecting,
  onFocus,
  onSnapshot,
  onLogIncident,
  onThumbnail,
  onRetry,
}: {
  camera: CameraItem;
  quality: string;
  reconnecting: boolean;
  onFocus: () => void;
  onSnapshot: (video: HTMLVideoElement | null) => void;
  onLogIncident: (video: HTMLVideoElement | null) => void;
  onThumbnail: (dataUrl: string) => void;
  onRetry: () => void;
}) {
  const [streamError, setStreamError] = useState(false);
  const [videoRatio, setVideoRatio] = useState("16 / 9");
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const showOffline = !camera.online || streamError;

  return (
    <article className="overflow-hidden rounded-xl border border-black/[0.08] bg-white transition dark:border-white/[0.08] dark:bg-[#111827]">
      <div className="flex items-center justify-between gap-2 px-3.5 py-2">
        <div
          className="flex min-w-0 items-center gap-2"
          title={`${camera.name} • ${camera.location} • ${qualityShortLabel(quality)}`}
        >
          <Icon name="cctv" size={15} className="shrink-0 text-[#064E3B] dark:text-slate-400" />
          <h3 className="truncate text-[13px] font-medium text-[#111827] dark:text-slate-100">
            <span className="text-slate-500 dark:text-slate-400">{camera.code} / </span>
            {camera.name}
          </h3>
          {showOffline ? (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-red-50 px-2 py-0.5 text-[11px] font-medium text-red-700 dark:bg-red-500/15 dark:text-red-300">
              <span className="h-1.5 w-1.5 rounded-full bg-red-600 dark:bg-red-400" aria-hidden="true" />
              Terputus
            </span>
          ) : (
            <span
              className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#15803D] dark:bg-[#FACC15]"
              title="Siaran langsung aktif"
              aria-label="Siaran langsung aktif"
            />
          )}
        </div>

        <div className="flex shrink-0 items-center gap-0.5">
          <button
            type="button"
            onClick={() => onSnapshot(videoRef.current)}
            disabled={showOffline}
            title="Simpan Foto"
            aria-label={`Simpan foto ${camera.name}`}
            className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 transition hover:bg-black/[0.05] hover:text-[#111827] disabled:opacity-35 dark:text-slate-400 dark:hover:bg-white/[0.08] dark:hover:text-white sm:h-8 sm:w-8"
          >
            <Icon name="camera" size={16} />
          </button>
          {!showOffline && (
            <button
              type="button"
              onClick={onFocus}
              title="Perbesar di Layar Pantau"
              aria-label={`Perbesar ${camera.name}`}
              className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 transition hover:bg-black/[0.05] hover:text-[#111827] dark:text-slate-400 dark:hover:bg-white/[0.08] dark:hover:text-white sm:h-8 sm:w-8"
            >
              <Icon name="expand" size={15} />
            </button>
          )}
          <button
            type="button"
            onClick={() => onLogIncident(videoRef.current)}
            title="Catat Kejadian"
            aria-label={`Catat kejadian ${camera.name}`}
            className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 transition hover:bg-black/[0.05] hover:text-[#064E3B] dark:text-slate-400 dark:hover:bg-white/[0.08] dark:hover:text-[#FACC15] sm:h-8 sm:w-8"
          >
            <Icon name="note" size={15} />
          </button>
        </div>
      </div>

      <div
        className="relative w-full overflow-hidden bg-[#111827]"
        style={{ aspectRatio: videoRatio }}
      >
        {showOffline ? (
          <div className="flex h-full flex-col items-center justify-center bg-[#111827] p-6 text-center text-white">
            <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-lg bg-red-500/20 text-red-300">
              <Icon name="alert" size={22} />
            </div>
            <p className="text-sm font-semibold">Koneksi kamera terputus</p>
            <p className="mt-1 max-w-xs text-xs text-slate-300">
              Terakhir aktif {camera.lastSeen}. Kartu memori lokal tetap merekam.
            </p>
            <button
              onClick={() => {
                setStreamError(false);
                onRetry();
              }}
              disabled={reconnecting}
              className="mt-3.5 flex min-h-[44px] items-center gap-2 rounded-lg bg-[#FACC15] px-4 py-2 text-xs font-semibold text-[#111827] transition hover:bg-[#EAB308] disabled:opacity-70"
            >
              <Icon name="refresh" size={15} />
              {reconnecting ? "Memeriksa..." : "Cek ulang"}
            </button>
          </div>
        ) : (
          <button
            onClick={onFocus}
            className="block h-full w-full text-left"
            aria-label={`Buka ${camera.name} di Layar Pantau`}
          >
            <HlsVideo
              src={camera.streamUrl}
              videoRef={videoRef}
              onDimensions={(w, h) => setVideoRatio(`${w} / ${h}`)}
              onThumbnail={onThumbnail}
              onStreamError={() => setStreamError(true)}
            />
          </button>
        )}
      </div>
    </article>
  );
}

function SelectDropdown({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const selected = options.find((opt) => opt.value === value) ?? options[0];

  useEffect(() => {
    if (!open) return;
    const handleOutside = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    window.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative">
      <span className="block text-xs font-medium text-slate-600 dark:text-slate-400">{label}</span>
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className={`mt-1.5 flex min-h-[42px] w-full items-center justify-between gap-3 rounded-lg border bg-white px-3 py-2 text-left text-sm font-medium text-[#111827] transition dark:bg-[#161D27] dark:text-slate-100 ${
          open
            ? "border-[#15803D] ring-2 ring-[#15803D]/15 dark:border-[#FACC15] dark:ring-[#FACC15]/15"
            : "border-black/[0.1] hover:border-black/[0.2] dark:border-white/[0.1] dark:hover:border-white/[0.2]"
        }`}
      >
        <span className="truncate">{selected.label}</span>
        <Icon
          name="chevron"
          size={15}
          className={`shrink-0 text-slate-400 transition ${open ? "-rotate-90" : "rotate-90"}`}
        />
      </button>

      {open && (
        <ul
          role="listbox"
          aria-label={label}
          className="absolute left-0 right-0 z-40 mt-1.5 overflow-hidden rounded-xl border border-black/[0.08] bg-white p-1 shadow-lg dark:border-white/[0.1] dark:bg-[#161D27] dark:shadow-black/50"
        >
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <li key={opt.value} role="option" aria-selected={isSelected}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                  }}
                  className={`flex min-h-[40px] w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm transition ${
                    isSelected
                      ? "bg-[#064E3B]/[0.08] font-medium text-[#064E3B] dark:bg-white/[0.08] dark:text-[#FACC15]"
                      : "font-normal text-slate-700 hover:bg-black/[0.04] dark:text-slate-200 dark:hover:bg-white/[0.05]"
                  }`}
                >
                  <span className="truncate">{opt.label}</span>
                  {isSelected && (
                    <Icon
                      name="check"
                      size={15}
                      className="shrink-0 text-[#15803D] dark:text-[#FACC15]"
                    />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function DatePickerDropdown({
  value,
  todayStr,
  onChange,
}: {
  value: string;
  todayStr: string;
  onChange: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const [selY, selM] = value.split("-").map(Number);
  const [viewYear, setViewYear] = useState(selY);
  const [viewMonth, setViewMonth] = useState(selM - 1);

  useEffect(() => {
    const [y, m] = value.split("-").map(Number);
    if (y && m) {
      setViewYear(y);
      setViewMonth(m - 1);
    }
  }, [value]);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    window.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  const monthLabel = new Intl.DateTimeFormat("id-ID", {
    month: "long",
    year: "numeric",
  }).format(new Date(viewYear, viewMonth, 1));

  const firstDayOffset = (new Date(viewYear, viewMonth, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const cells: (number | null)[] = [
    ...Array(firstDayOffset).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  const shiftMonth = (delta: number) => {
    const next = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  };

  return (
    <div ref={containerRef} className="relative min-w-[170px] flex-1">
      <button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label="Pilih tanggal rekaman"
        onClick={() => setOpen((prev) => !prev)}
        className={`flex min-h-[42px] w-full items-center justify-between gap-2 rounded-lg border bg-white px-3 py-2 text-left text-sm font-medium text-[#111827] transition dark:bg-[#161D27] dark:text-slate-100 ${
          open
            ? "border-[#15803D] ring-2 ring-[#15803D]/15 dark:border-[#FACC15] dark:ring-[#FACC15]/15"
            : "border-black/[0.1] hover:border-black/[0.2] dark:border-white/[0.1] dark:hover:border-white/[0.2]"
        }`}
      >
        <span className="flex items-center gap-2 truncate">
          <Icon name="calendar" size={15} className="shrink-0 text-[#064E3B] dark:text-[#FACC15]" />
          <span className="truncate">{formatDateIndonesian(value)}</span>
        </span>
        <Icon
          name="chevron"
          size={15}
          className={`shrink-0 text-slate-400 transition ${open ? "-rotate-90" : "rotate-90"}`}
        />
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Kalender pilih tanggal"
          className="absolute left-0 z-40 mt-1.5 w-[292px] rounded-xl border border-black/[0.08] bg-white p-3.5 shadow-lg dark:border-white/[0.1] dark:bg-[#161D27] dark:shadow-black/50 sm:right-0 sm:left-auto"
        >
          <div className="mb-3 flex items-center justify-between">
            <button
              type="button"
              onClick={() => shiftMonth(-1)}
              aria-label="Bulan sebelumnya"
              className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-600 hover:bg-black/[0.05] dark:text-slate-300 dark:hover:bg-white/[0.08]"
            >
              <Icon name="chevron" size={16} className="rotate-180" />
            </button>
            <span className="text-sm font-semibold capitalize text-[#111827] dark:text-white">
              {monthLabel}
            </span>
            <button
              type="button"
              onClick={() => shiftMonth(1)}
              aria-label="Bulan berikutnya"
              className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-600 hover:bg-black/[0.05] dark:text-slate-300 dark:hover:bg-white/[0.08]"
            >
              <Icon name="chevron" size={16} />
            </button>
          </div>

          <div className="mb-1 grid grid-cols-7 text-center text-[11px] font-medium text-slate-500 dark:text-slate-400">
            {["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"].map((d) => (
              <span key={d} className="py-1">
                {d}
              </span>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {cells.map((day, idx) => {
              if (day === null) return <span key={`empty-${idx}`} />;
              const iso = `${viewYear}-${String(viewMonth + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
              const isSelected = iso === value;
              const isToday = iso === todayStr;
              return (
                <button
                  key={iso}
                  type="button"
                  onClick={() => {
                    onChange(iso);
                    setOpen(false);
                  }}
                  aria-pressed={isSelected}
                  className={`flex h-9 w-full items-center justify-center rounded-lg text-xs font-medium tabular-nums transition ${
                    isSelected
                      ? "bg-[#064E3B] text-white dark:bg-[#FACC15] dark:text-[#111827]"
                      : isToday
                        ? "border border-[#15803D] text-[#064E3B] hover:bg-[#15803D]/10 dark:border-[#FACC15]/50 dark:text-[#FACC15]"
                        : "text-slate-700 hover:bg-black/[0.05] dark:text-slate-200 dark:hover:bg-white/[0.08]"
                  }`}
                >
                  {day}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function MonitorWallTile({
  camera,
  paused = false,
  reconnecting,
  isSingleView,
  onSelectSingle,
  onSnapshot,
  onLogIncident,
  onThumbnail,
  onRetry,
}: {
  camera: CameraItem;
  paused?: boolean;
  reconnecting: boolean;
  isSingleView: boolean;
  onSelectSingle: () => void;
  onSnapshot: (video: HTMLVideoElement | null) => void;
  onLogIncident: (video: HTMLVideoElement | null) => void;
  onThumbnail: (dataUrl: string) => void;
  onRetry: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [streamError, setStreamError] = useState(false);
  const showOffline = !camera.online || streamError;

  return (
    <div className="flex min-h-0 flex-col overflow-hidden rounded-xl border border-white/[0.08] bg-[#111827]">
      <div className="flex items-center justify-between gap-2 px-3.5 py-2">
        <div className="flex min-w-0 items-center gap-2">
          <Icon name="cctv" size={15} className="shrink-0 text-slate-400" />
          <span className="truncate text-[13px] font-medium text-slate-100">
            <span className="text-slate-400">{camera.code} / </span>
            {camera.name}
          </span>
          {showOffline ? (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-red-500/15 px-2 py-0.5 text-[11px] font-medium text-red-300">
              <span className="h-1.5 w-1.5 rounded-full bg-red-400" aria-hidden="true" />
              Terputus
            </span>
          ) : paused ? (
            <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-medium text-slate-300">
              Dijeda
            </span>
          ) : (
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#FACC15]" aria-hidden="true" />
          )}
        </div>
        <div className="flex shrink-0 items-center gap-0.5">
          {!showOffline && (
            <>
              <button
                type="button"
                onClick={() => onSnapshot(videoRef.current)}
                title="Simpan Foto"
                aria-label={`Simpan foto ${camera.name}`}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-white/[0.08] hover:text-white"
              >
                <Icon name="camera" size={15} />
              </button>
              {!isSingleView && (
                <button
                  type="button"
                  onClick={onSelectSingle}
                  title="Fokus kamera ini"
                  aria-label={`Fokus ke ${camera.name}`}
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-white/[0.08] hover:text-white"
                >
                  <Icon name="expand" size={14} />
                </button>
              )}
              <button
                type="button"
                onClick={() => onLogIncident(videoRef.current)}
                title="Catat Kejadian"
                aria-label={`Catat kejadian ${camera.name}`}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-white/[0.08] hover:text-[#FACC15]"
              >
                <Icon name="note" size={15} />
              </button>
            </>
          )}
        </div>
      </div>
      <div className="relative min-h-0 flex-1 bg-[#0B0F14]">
        {showOffline ? (
          <div className="flex h-full flex-col items-center justify-center p-6 text-center text-white">
            <Icon name="alert" size={26} className="mb-2 text-red-400" />
            <p className="text-sm font-bold">Koneksi {camera.name} terputus</p>
            <p className="mt-1 text-xs text-slate-300">
              Kartu memori lokal tetap merekam secara otomatis.
            </p>
            <button
              type="button"
              onClick={() => {
                setStreamError(false);
                onRetry();
              }}
              disabled={reconnecting}
              className="mt-3 flex min-h-[44px] items-center gap-2 rounded-lg bg-[#FACC15] px-4 py-2 text-xs font-bold text-[#111827] hover:bg-[#EAB308]"
            >
              <Icon name="refresh" size={15} />
              {reconnecting ? "Memeriksa..." : "Cek ulang"}
            </button>
          </div>
        ) : isSingleView ? (
          <HlsVideo
            src={camera.streamUrl}
            paused={paused}
            videoRef={videoRef}
            onThumbnail={onThumbnail}
            onStreamError={() => setStreamError(true)}
            className={paused ? "opacity-75 grayscale-[25%]" : ""}
          />
        ) : (
          <button
            type="button"
            onClick={onSelectSingle}
            className="block h-full w-full text-left"
            aria-label={`Fokus ke ${camera.name}`}
          >
            <HlsVideo
              src={camera.streamUrl}
              paused={paused}
              videoRef={videoRef}
              onThumbnail={onThumbnail}
              onStreamError={() => setStreamError(true)}
              className={paused ? "opacity-75 grayscale-[25%]" : ""}
            />
          </button>
        )}
      </div>
    </div>
  );
}

function loadStored<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function getCsrfToken(): string {
  return (
    document.querySelector<HTMLMetaElement>('meta[name="csrf-token"]')?.content ?? ""
  );
}

function setCsrfToken(token: string) {
  const meta = document.querySelector<HTMLMetaElement>('meta[name="csrf-token"]');
  if (meta && token) meta.content = token;
}

async function apiJson<T>(url: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(url, {
    credentials: "same-origin",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      "X-CSRF-TOKEN": getCsrfToken(),
      ...(init.headers ?? {}),
    },
    ...init,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { message?: string }).message || "Permintaan gagal");
  }
  return data as T;
}

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loginUser, setLoginUser] = useState("");
  const [loginPass, setLoginPass] = useState("");
  const [loginError, setLoginError] = useState("");

  const [activeNav, setActiveNav] = useState("Beranda");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const profileMenuRef = useRef<HTMLDivElement>(null);
  const [toast, setToast] = useState("");
  const [now, setNow] = useState(new Date());
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem("cctv-cipetir-theme") === "dark";
    } catch {
      return false;
    }
  });

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDarkMode);
    try {
      window.localStorage.setItem("cctv-cipetir-theme", isDarkMode ? "dark" : "light");
    } catch {
      // Abaikan jika penyimpanan browser tidak tersedia
    }
  }, [isDarkMode]);

  useEffect(() => {
    if (!profileOpen) return;
    const handleOutside = (event: MouseEvent) => {
      if (!profileMenuRef.current?.contains(event.target as Node)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [profileOpen]);

  // State kamera & koneksi (tersimpan di localStorage)
  const [cameras, setCameras] = useState<CameraItem[]>(() =>
    loadStored("cctv-cipetir-cameras", initialCameras),
  );
  const [thumbnails, setThumbnails] = useState<Record<string, string>>({});
  const [incidentSnapshot, setIncidentSnapshot] = useState<string | null>(null);
  const [reconnectingId, setReconnectingId] = useState<string | null>(null);
  const [monitorWallOpen, setMonitorWallOpen] = useState(false);
  const [monitorWallView, setMonitorWallView] = useState<"all" | string>("all");
  const [monitorWallPaused, setMonitorWallPaused] = useState(false);
  const monitorWallRef = useRef<HTMLDivElement>(null);

  // State aktivitas & catat kejadian
  const [activities, setActivities] = useState<ActivityItem[]>(() =>
    loadStored("cctv-cipetir-activities", initialActivities),
  );
  const [unreadCount, setUnreadCount] = useState(initialActivities.length);
  const [activityFilter, setActivityFilter] = useState("Semua");
  const [incidentCamera, setIncidentCamera] = useState<CameraItem | null>(null);
  const [incidentNote, setIncidentNote] = useState("");

  // State rekaman DVR (maksimal 10 menit terakhir)
  const [playbackCameraId, setPlaybackCameraId] = useState(initialCameras[0].id);
  const [playbackDate, setPlaybackDate] = useState(() => getDateOffset(0));
  const [dvrStatus, setDvrStatus] = useState<Record<string, DvrCamStatus>>({});
  const [dvrReloadKey, setDvrReloadKey] = useState(0);
  const [dvrCurrentTime, setDvrCurrentTime] = useState(0);
  const [dvrDuration, setDvrDuration] = useState(0);
  const [dvrPlaying, setDvrPlaying] = useState(false);
  const [dvrVideoRatio, setDvrVideoRatio] = useState("16 / 9");
  const dvrVideoRef = useRef<HTMLVideoElement | null>(null);

  // State pengaturan umum & terpisah per kamera
  const [notificationsEnabled, setNotificationsEnabled] = useState<boolean>(() =>
    loadStored("cctv-cipetir-notif-enabled", true),
  );
  const [recordingEnabled, setRecordingEnabled] = useState<boolean>(() =>
    loadStored("cctv-cipetir-rec-enabled", true),
  );
  const [selectedCameraId, setSelectedCameraId] = useState(initialCameras[0].id);
  const [cameraSettings, setCameraSettings] = useState<Record<string, CameraSettings>>(() =>
    loadStored("cctv-cipetir-cam-settings", initialCameraSettings),
  );
  const [draftName, setDraftName] = useState(initialCameras[0].name);
  const [draftLocation, setDraftLocation] = useState(initialCameras[0].location);
  const [draftSourceUrl, setDraftSourceUrl] = useState(initialCameras[0].sourceUrl);
  const [savingSource, setSavingSource] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem("cctv-cipetir-cameras", JSON.stringify(cameras));
    } catch {
      // Abaikan jika localStorage penuh/tidak tersedia
    }
  }, [cameras]);

  useEffect(() => {
    try {
      window.localStorage.setItem("cctv-cipetir-activities", JSON.stringify(activities));
    } catch {
      // Abaikan
    }
  }, [activities]);

  useEffect(() => {
    try {
      window.localStorage.setItem("cctv-cipetir-cam-settings", JSON.stringify(cameraSettings));
      window.localStorage.setItem("cctv-cipetir-rec-enabled", JSON.stringify(recordingEnabled));
      window.localStorage.setItem(
        "cctv-cipetir-notif-enabled",
        JSON.stringify(notificationsEnabled),
      );
    } catch {
      // Abaikan
    }
  }, [cameraSettings, recordingEnabled, notificationsEnabled]);

  useEffect(() => {
    let active = true;
    const loadFromLaravel = async () => {
      try {
        const data = await apiJson<{
          authenticated?: boolean;
          csrfToken?: string;
          cameras: CameraItem[];
          cameraSettings: Record<string, CameraSettings>;
          activities: ActivityItem[];
          unreadCount: number;
          settings: { recordingEnabled: boolean; notificationsEnabled: boolean };
        }>("/api/bootstrap");
        if (!active) return;
        if (typeof data.authenticated === "boolean") setIsLoggedIn(data.authenticated);
        if (data.csrfToken) setCsrfToken(data.csrfToken);
        if (data.cameras?.length) {
          setCameras(data.cameras);
          setCameraSettings(data.cameraSettings);
          setPlaybackCameraId((prev) =>
            data.cameras.some((c) => c.id === prev) ? prev : data.cameras[0].id,
          );
          setSelectedCameraId((prev) =>
            data.cameras.some((c) => c.id === prev) ? prev : data.cameras[0].id,
          );
        }
        if (Array.isArray(data.activities)) {
          setActivities(data.activities);
          setUnreadCount(data.unreadCount ?? 0);
        }
        if (data.settings) {
          setRecordingEnabled(data.settings.recordingEnabled);
          setNotificationsEnabled(data.settings.notificationsEnabled);
        }
      } catch {
        // Fallback ke state lokal jika API belum siap
      }
    };
    void loadFromLaravel();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    let active = true;
    const fetchStatus = async () => {
      try {
        const res = await fetch("/cctv-dvr/status");
        if (!res.ok) return;
        const data = (await res.json()) as Record<string, DvrCamStatus>;
        if (active) setDvrStatus(data);
      } catch {
        // Abaikan jika server DVR belum siap
      }
    };
    fetchStatus();
    const timer = window.setInterval(fetchStatus, 5000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, []);

  const currentCamDvr = dvrStatus[playbackCameraId];
  const hasDvrSegments = (currentCamDvr?.segmentCount ?? 0) > 0;
  const isTodaySelected = playbackDate === getDateOffset(0);

  useEffect(() => {
    if (activeNav !== "Rekaman" || !isTodaySelected || !hasDvrSegments) return;
    const video = dvrVideoRef.current;
    if (!video) return;

    const playlistUrl = `/cctv-dvr/${playbackCameraId}/playlist.m3u8?v=${dvrReloadKey}`;
    setDvrPlaying(false);
    setDvrCurrentTime(0);
    let hls: Hls | null = null;

    if (Hls.isSupported()) {
      hls = new Hls({ enableWorker: true });
      hls.loadSource(playlistUrl);
      hls.attachMedia(video);
      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        video.play().catch(() => {});
      });
      hls.on(Hls.Events.ERROR, (_event, data) => {
        if (data.fatal) {
          if (data.type === Hls.ErrorTypes.MEDIA_ERROR) {
            hls?.recoverMediaError();
          } else if (data.type === Hls.ErrorTypes.NETWORK_ERROR) {
            hls?.startLoad();
          }
        }
      });
    } else if (video.canPlayType("application/vnd.apple.mpegurl")) {
      video.src = playlistUrl;
      video.play().catch(() => {});
    }

    return () => {
      hls?.destroy();
    };
  }, [activeNav, playbackCameraId, isTodaySelected, hasDvrSegments, dvrReloadKey]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 3000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSidebarOpen(false);
        setProfileOpen(false);
        if (incidentCamera) {
          setIncidentCamera(null);
        } else {
          setMonitorWallOpen(false);
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [incidentCamera]);

  const navigateTo = (page: string) => {
    setActiveNav(page);
    setSidebarOpen(false);
    setProfileOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const date = new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(now);

  const time = new Intl.DateTimeFormat("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(now);

  const shortTime = new Intl.DateTimeFormat("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(now);

  const offlineCount = cameras.filter((c) => !c.online).length;
  const totalDvrSec = cameras.reduce((sum, cam) => sum + (dvrStatus[cam.id]?.durationSec ?? 0), 0);
  const onlinePct = cameras.length > 0 ? Math.round(((cameras.length - offlineCount) / cameras.length) * 100) : 0;
  const playbackCamera = cameras.find((c) => c.id === playbackCameraId) ?? cameras[0];
  const selectedCamera = cameras.find((c) => c.id === selectedCameraId) ?? cameras[0];
  const activeCamSetting = cameraSettings[selectedCamera.id] ?? initialCameraSettings["cam-1"];

  useEffect(() => {
    setDraftName(selectedCamera.name);
    setDraftLocation(selectedCamera.location);
    setDraftSourceUrl(selectedCamera.sourceUrl);
  }, [selectedCamera.id, selectedCamera.name, selectedCamera.location, selectedCamera.sourceUrl]);

  const handleSaveCameraConfig = async () => {
    const cleanName = draftName.trim();
    const cleanLoc = draftLocation.trim();
    const cleanUrl = draftSourceUrl.trim();
    if (!cleanName || !cleanUrl) {
      setToast("Nama kamera dan alamat sumber (.m3u8) wajib diisi");
      return;
    }
    if (!/^https?:\/\//i.test(cleanUrl)) {
      setToast("Alamat sumber harus diawali http:// atau https://");
      return;
    }

    setSavingSource(true);
    try {
      const res = await apiJson<{ camera: CameraItem; urlChanged: boolean }>(
        `/api/cameras/${selectedCamera.id}`,
        {
          method: "PUT",
          body: JSON.stringify({
            name: cleanName,
            location: cleanLoc || selectedCamera.location,
            sourceUrl: cleanUrl,
            quality: activeCamSetting.quality,
            recordingMode: activeCamSetting.recordingMode,
            motionDetection: activeCamSetting.motionDetection,
            nightVision: activeCamSetting.nightVision,
            motionSensitivity: activeCamSetting.motionSensitivity,
          }),
        },
      );
      setCameras((prev) =>
        prev.map((cam) =>
          cam.id === selectedCamera.id
            ? {
                ...res.camera,
                streamUrl: res.urlChanged
                  ? `/cctv-dvr/${cam.id}/live.m3u8?v=${Date.now()}`
                  : cam.streamUrl,
              }
            : cam,
        ),
      );
      if (res.urlChanged) {
        setDvrReloadKey((k) => k + 1);
      }
      setToast(
        res.urlChanged
          ? `Sumber & pengaturan ${cleanName} disimpan ke database`
          : `Pengaturan ${cleanName} tersimpan di database`,
      );
    } catch {
      setToast("Gagal menyimpan pengaturan ke server Laravel");
    } finally {
      setSavingSource(false);
    }
  };
  const todayStr = getDateOffset(0);
  const yesterdayStr = getDateOffset(1);

  const updateSelectedCameraSetting = <K extends keyof CameraSettings>(
    key: K,
    value: CameraSettings[K],
  ) => {
    setCameraSettings((prev) => ({
      ...prev,
      [selectedCamera.id]: {
        ...prev[selectedCamera.id],
        [key]: value,
      },
    }));
  };

  const handleLoginSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!loginUser.trim() || !loginPass.trim()) {
      setLoginError("Nama pengguna dan kata sandi wajib diisi.");
      return;
    }
    setLoginError("");
    try {
      const res = await apiJson<{ authenticated: boolean; csrfToken?: string }>("/api/login", {
        method: "POST",
        body: JSON.stringify({ username: loginUser.trim(), password: loginPass }),
      });
      if (res.csrfToken) setCsrfToken(res.csrfToken);
      setIsLoggedIn(true);
      setLoginUser("");
      setLoginPass("");
      setActiveNav("Beranda");
      setToast("Berhasil masuk sebagai Admin");
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : "Gagal masuk");
    }
  };

  const toggleCameraConnection = (id: string) => {
    void apiJson<{ camera: CameraItem }>(`/api/cameras/${id}/toggle-status`, {
      method: "POST",
    })
      .then((res) => {
        setCameras((prev) => prev.map((cam) => (cam.id === id ? res.camera : cam)));
      })
      .catch(() => {
        setCameras((prev) =>
          prev.map((cam) =>
            cam.id === id
              ? {
                  ...cam,
                  online: !cam.online,
                  lastSeen: cam.online ? `${shortTime} WIB` : "Baru saja",
                }
              : cam,
          ),
        );
      });
  };

  const handleRetryCamera = (cam: CameraItem) => {
    setReconnectingId(cam.id);
    void apiJson<{ camera: CameraItem }>(`/api/cameras/${cam.id}/toggle-status`, {
      method: "POST",
      body: JSON.stringify({ forceOnline: true }),
    })
      .then((res) => {
        setCameras((prev) => prev.map((item) => (item.id === cam.id ? res.camera : item)));
        setToast(`${cam.name} berhasil tersambung kembali`);
      })
      .catch(() => {
        setToast(`Gagal menyambungkan ulang ${cam.name}`);
      })
      .finally(() => {
        setReconnectingId(null);
      });
  };

  const handleSaveIncident = async (event: FormEvent) => {
    event.preventDefault();
    if (!incidentCamera) return;
    const trimmed = incidentNote.trim();
    if (!trimmed) {
      setToast("Isi catatan kejadian terlebih dahulu");
      return;
    }
    try {
      const res = await apiJson<{ activity: ActivityItem; unreadCount: number }>(
        "/api/activities",
        {
          method: "POST",
          body: JSON.stringify({
            cameraSlug: incidentCamera.id,
            title: trimmed,
            snapshot: incidentSnapshot,
          }),
        },
      );
      setActivities((prev) => [res.activity, ...prev]);
      setUnreadCount(res.unreadCount);
      setIncidentNote("");
      setIncidentCamera(null);
      setToast("Catatan kejadian tersimpan di database");
    } catch {
      setToast("Gagal menyimpan catatan kejadian");
    }
  };

  const filteredActivities = activities.filter((item) => {
    if (activityFilter === "Semua") return true;
    if (activityFilter === "Catatan Petugas") return item.type === "catatan";
    return item.camera === activityFilter;
  });

  if (!isLoggedIn) {
    return (
      <main className="relative flex min-h-screen items-center justify-center bg-[#F2F4F3] p-5 text-[#111827] dark:bg-[#0B0F14] dark:text-slate-100">
        <button
          type="button"
          onClick={() => setIsDarkMode((prev) => !prev)}
          aria-pressed={isDarkMode}
          aria-label={isDarkMode ? "Ganti ke Mode Terang" : "Ganti ke Mode Gelap"}
          className="fixed right-5 top-5 flex min-h-[44px] items-center gap-2 rounded-full border border-black/[0.08] bg-white px-3.5 py-1.5 text-xs font-medium text-[#111827] transition hover:border-black/[0.18] dark:border-white/[0.08] dark:bg-[#141A23] dark:text-slate-200 dark:hover:border-white/[0.18] sm:min-h-0 sm:h-9"
        >
          <Icon
            name={isDarkMode ? "sun" : "moon"}
            size={14}
            className={isDarkMode ? "text-[#FACC15]" : "text-[#064E3B]"}
          />
          {isDarkMode ? "Terang" : "Gelap"}
        </button>

        <div className="w-full max-w-md rounded-xl border border-black/[0.08] bg-white p-7 dark:border-white/[0.08] dark:bg-[#111827] sm:p-8">
          <div className="flex items-center gap-3">
            {/* TODO: ganti placeholder dengan logo resmi Desa Cipetir */}
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-dashed border-[#064E3B]/40 bg-[#FACC15] text-[11px] font-bold tracking-wide text-[#064E3B]">
              LOGO
            </div>
            <div>
              <h1 className="text-lg font-semibold tracking-tight text-[#111827] dark:text-white">
                CCTV Desa Cipetir
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">Masuk akun Admin</p>
            </div>
          </div>

          <form onSubmit={handleLoginSubmit} className="mt-6 space-y-4">
            <label className="block">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                Nama pengguna
              </span>
              <input
                type="text"
                autoComplete="username"
                value={loginUser}
                onChange={(event) => {
                  setLoginUser(event.target.value);
                  setLoginError("");
                }}
                placeholder="Admin"
                className="mt-1.5 min-h-[42px] w-full rounded-lg border border-black/[0.1] bg-white px-3 py-2 text-sm text-[#111827] placeholder:text-slate-400 dark:border-white/[0.1] dark:bg-[#161D27] dark:text-slate-100 dark:placeholder:text-slate-500"
              />
            </label>

            <label className="block">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                Kata sandi
              </span>
              <input
                type="password"
                autoComplete="current-password"
                value={loginPass}
                onChange={(event) => {
                  setLoginPass(event.target.value);
                  setLoginError("");
                }}
                placeholder="Masukkan kata sandi"
                className="mt-1.5 min-h-[42px] w-full rounded-lg border border-black/[0.1] bg-white px-3 py-2 text-sm text-[#111827] placeholder:text-slate-400 dark:border-white/[0.1] dark:bg-[#161D27] dark:text-slate-100 dark:placeholder:text-slate-500"
              />
            </label>

            {loginError && (
              <p
                role="alert"
                className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700 dark:bg-red-500/15 dark:text-red-300"
              >
                {loginError}
              </p>
            )}

            <button
              type="submit"
              className="min-h-[44px] w-full rounded-lg bg-[#064E3B] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#15803D] dark:bg-[#15803D] dark:hover:bg-[#064E3B]"
            >
              Masuk
            </button>
          </form>

          <p className="mt-4 text-center text-xs text-slate-500 dark:text-slate-400">
            Akun default: <span className="font-medium text-slate-700 dark:text-slate-300">Admin</span> /{" "}
            <span className="font-medium text-slate-700 dark:text-slate-300">cipetir123</span>
          </p>
        </div>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-[#F2F4F3] text-[#111827] dark:bg-[#0B0F14] dark:text-slate-100">
      {sidebarOpen && (
        <button
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-label="Tutup menu navigasi"
        />
      )}

      <aside
        aria-label="Menu navigasi utama"
        className={`fixed inset-y-0 left-0 z-50 flex w-[232px] flex-col border-r border-white/[0.08] bg-[#064E3B] px-3 py-5 text-white transition-transform duration-300 dark:bg-[#053B2D] lg:translate-x-0 ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="mb-7 flex items-center justify-between px-2">
          <div className="flex items-center gap-2.5">
            {/* TODO: ganti placeholder dengan logo resmi Desa Cipetir */}
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-dashed border-[#064E3B]/40 bg-[#FACC15] text-[10px] font-bold tracking-wide text-[#064E3B]">
              LOGO
            </div>
            <div>
              <div className="text-[15px] font-semibold leading-tight tracking-tight">
                Desa Cipetir
              </div>
              <div className="mt-0.5 text-[11px] font-normal text-emerald-100/75">
                Pantauan CCTV
              </div>
            </div>
          </div>
          <button
            className="flex h-10 w-10 items-center justify-center rounded-lg text-white/90 hover:bg-white/10 lg:hidden"
            onClick={() => setSidebarOpen(false)}
            aria-label="Tutup menu"
          >
            <Icon name="close" />
          </button>
        </div>

        <nav className="space-y-0.5" aria-label="Menu utama">
          <p className="mb-2 px-3 text-[11px] font-medium text-emerald-100/65">Menu Utama</p>
          {navItems.map((item) => (
            <button
              key={item.label}
              onClick={() => navigateTo(item.label)}
              aria-current={activeNav === item.label ? "page" : undefined}
              className={`flex min-h-[42px] w-full items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-medium transition ${
                activeNav === item.label
                  ? "bg-white text-[#064E3B] dark:bg-[#FACC15] dark:text-[#111827]"
                  : "text-emerald-50/90 hover:bg-white/[0.08] hover:text-white"
              }`}
            >
              <Icon name={item.icon} size={17} />
              {item.label}
              {item.label === "Notifikasi" && unreadCount > 0 && (
                <span
                  className={`ml-auto rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums ${
                    activeNav === item.label
                      ? "bg-[#FACC15] text-[#111827] dark:bg-[#111827] dark:text-[#FACC15]"
                      : "bg-[#FACC15] text-[#111827]"
                  }`}
                >
                  {unreadCount}
                </span>
              )}
            </button>
          ))}
        </nav>

        <nav className="mt-5 space-y-0.5 border-t border-white/10 pt-5" aria-label="Menu sistem">
          <p className="mb-2 px-3 text-[11px] font-medium text-emerald-100/65">Sistem</p>
          {[
            { label: "Pengaturan", icon: "settings" as IconName },
            { label: "Bantuan", icon: "help" as IconName },
          ].map((item) => (
            <button
              key={item.label}
              onClick={() => navigateTo(item.label)}
              aria-current={activeNav === item.label ? "page" : undefined}
              className={`flex min-h-[42px] w-full items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-medium transition ${
                activeNav === item.label
                  ? "bg-white text-[#064E3B] dark:bg-[#FACC15] dark:text-[#111827]"
                  : "text-emerald-50/90 hover:bg-white/[0.08] hover:text-white"
              }`}
            >
              <Icon name={item.icon} size={17} /> {item.label}
            </button>
          ))}
        </nav>

        <button
          onClick={() => navigateTo("Status Sistem")}
          aria-current={activeNav === "Status Sistem" ? "page" : undefined}
          className={`mt-auto rounded-xl border p-3 text-left transition ${
            offlineCount > 0
              ? "border-red-300/60 bg-red-950/60 hover:bg-red-950/80"
              : activeNav === "Status Sistem"
                ? "border-white/35 bg-white/[0.14]"
                : "border-white/10 bg-white/[0.05] hover:border-white/20 hover:bg-white/[0.09]"
          }`}
        >
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-medium">Status Sistem</span>
            <Icon name="chevron" size={14} className="text-emerald-100/80" />
          </div>
          <div className="mb-2 h-1 overflow-hidden rounded-full bg-black/25">
            <div
              className={`h-full rounded-full transition-all ${offlineCount > 0 ? "bg-red-400" : "bg-[#FACC15]"}`}
              style={{ width: `${onlinePct}%` }}
            />
          </div>
          <p className="text-[11px] tabular-nums text-emerald-100/80">
            {offlineCount > 0
              ? `${offlineCount} kamera terputus`
              : `${cameras.length - offlineCount}/${cameras.length} aktif • DVR ${formatDurationMMSS(totalDvrSec)}`}
          </p>
        </button>
      </aside>

      <main className="min-h-screen lg:ml-[232px]">
        <header className="sticky top-0 z-30 flex h-[56px] items-center justify-between gap-2 border-b border-black/[0.06] bg-white/90 px-4 backdrop-blur-md dark:border-white/[0.07] dark:bg-[#0F141B]/90 sm:px-6">
          <div className="flex min-w-0 items-center gap-2">
            <button
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-black/[0.08] text-[#111827] hover:bg-black/[0.04] dark:border-white/[0.08] dark:text-slate-200 dark:hover:bg-white/[0.06] lg:hidden"
              onClick={() => setSidebarOpen(true)}
              aria-label="Buka menu navigasi"
              aria-expanded={sidebarOpen}
            >
              <Icon name="menu" size={17} />
            </button>

            <div className="flex min-h-[40px] min-w-0 items-center gap-2 rounded-full border border-black/[0.08] bg-[#F7F9F8] px-3.5 text-xs dark:border-white/[0.08] dark:bg-[#161D27] sm:min-h-0 sm:h-9">
              <Icon
                name="calendar"
                size={14}
                className="hidden shrink-0 text-slate-500 dark:text-slate-400 sm:block"
              />
              <span className="hidden truncate font-normal capitalize text-slate-600 dark:text-slate-300 sm:inline">
                {date}
              </span>
              <span
                className="hidden h-3 w-px bg-black/[0.12] dark:bg-white/[0.14] sm:inline-block"
                aria-hidden="true"
              />
              <span className="shrink-0 font-medium tabular-nums text-[#111827] dark:text-slate-100">
                {time}{" "}
                <span className="font-normal text-slate-500 dark:text-slate-400">WIB</span>
              </span>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <span className="hidden text-xs font-normal text-slate-400 dark:text-slate-500 md:inline">
              Simulasi
            </span>

            <button
              type="button"
              role="switch"
              aria-checked={isDarkMode}
              onClick={() => setIsDarkMode((prev) => !prev)}
              aria-label={isDarkMode ? "Ganti ke Mode Terang" : "Ganti ke Mode Gelap"}
              title={isDarkMode ? "Ganti ke Mode Terang" : "Ganti ke Mode Gelap"}
              className="flex min-h-[40px] items-center gap-1.5 rounded-full border border-black/[0.08] bg-[#F7F9F8] px-3 text-xs font-medium text-slate-700 transition hover:border-black/[0.16] hover:text-[#111827] dark:border-white/[0.08] dark:bg-[#161D27] dark:text-slate-300 dark:hover:border-white/[0.16] dark:hover:text-white sm:min-h-0 sm:h-9"
            >
              <Icon
                name={isDarkMode ? "sun" : "moon"}
                size={14}
                className={isDarkMode ? "text-[#FACC15]" : "text-slate-600"}
              />
              <span className="hidden sm:inline">{isDarkMode ? "Terang" : "Gelap"}</span>
            </button>

            <div ref={profileMenuRef} className="relative">
              <button
                type="button"
                onClick={() => setProfileOpen(!profileOpen)}
                className="flex min-h-[40px] items-center gap-2 rounded-full border border-black/[0.08] bg-[#F7F9F8] pl-1.5 pr-3 text-xs font-medium text-[#111827] transition hover:border-black/[0.16] dark:border-white/[0.08] dark:bg-[#161D27] dark:text-slate-100 dark:hover:border-white/[0.16] sm:min-h-0 sm:h-9"
                aria-expanded={profileOpen}
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-black/[0.06] text-slate-600 dark:bg-white/[0.08] dark:text-slate-300">
                  <Icon name="person" size={13} />
                </span>
                <span>Admin</span>
                <Icon
                  name="chevron"
                  size={13}
                  className={`text-slate-400 transition ${profileOpen ? "-rotate-90" : "rotate-90"}`}
                />
              </button>
              {profileOpen && (
                <div className="absolute right-0 top-11 w-44 rounded-xl border border-black/[0.08] bg-white p-1 shadow-lg dark:border-white/[0.1] dark:bg-[#161D27] dark:shadow-black/50">
                  <button
                    onClick={() => navigateTo("Pengaturan")}
                    className="flex min-h-[40px] w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-[#111827] hover:bg-black/[0.04] dark:text-slate-200 dark:hover:bg-white/[0.06]"
                  >
                    <Icon name="settings" size={14} className="text-slate-400" />
                    Pengaturan
                  </button>
                  <button
                    onClick={() => {
                      setProfileOpen(false);
                      void apiJson<{ csrfToken?: string }>("/api/logout", { method: "POST" })
                        .then((res) => {
                          if (res.csrfToken) setCsrfToken(res.csrfToken);
                        })
                        .finally(() => setIsLoggedIn(false));
                    }}
                    className="flex min-h-[40px] w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-red-700 hover:bg-red-50 dark:text-red-300 dark:hover:bg-red-500/15"
                  >
                    <Icon name="logout" size={14} />
                    Keluar
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <div className="mx-auto max-w-[1600px] p-4 sm:p-6">
          {activeNav !== "Beranda" && (
            <section className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
              <h1 className="text-xl font-semibold tracking-tight text-[#111827] dark:text-white">
                {activeNav}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {activeNav === "Rekaman"
                  ? "Putar ulang & unduh rekaman 10 menit terakhir"
                  : activeNav === "Notifikasi"
                    ? "Riwayat sistem & catatan petugas"
                    : activeNav === "Pengaturan"
                      ? "Setelan NVR & sumber tiap kamera"
                      : activeNav === "Status Sistem"
                        ? "Penyimpanan NVR & status kamera"
                        : "Panduan singkat operasional CCTV"}
              </p>
            </section>
          )}

          {activeNav === "Beranda" && (
            <section className="space-y-4">
              {offlineCount > 0 && (
                <div
                  role="alert"
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-red-950 dark:border-red-500/30 dark:bg-red-500/15 dark:text-red-100"
                >
                  <div className="flex items-center gap-2.5">
                    <Icon
                      name="alert"
                      size={17}
                      className="shrink-0 text-red-700 dark:text-red-300"
                    />
                    <p className="text-xs font-medium sm:text-sm">
                      {offlineCount} kamera terputus. Kartu memori lokal tetap merekam.
                    </p>
                  </div>
                  <button
                    onClick={() => navigateTo("Status Sistem")}
                    className="min-h-[40px] rounded-lg bg-red-700 px-3.5 py-1.5 text-xs font-medium text-white transition hover:bg-red-800 dark:bg-red-600 dark:hover:bg-red-500 sm:min-h-[34px]"
                  >
                    Cek Status
                  </button>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <h1 className="text-xl font-semibold tracking-tight text-[#111827] dark:text-white">
                    Pantauan CCTV
                  </h1>
                  <span className="text-xs font-medium tabular-nums text-slate-500 dark:text-slate-400">
                    • {cameras.length - offlineCount}/{cameras.length} aktif
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setMonitorWallView("all");
                    setMonitorWallPaused(false);
                    setMonitorWallOpen(true);
                  }}
                  className="flex min-h-[40px] items-center gap-2 rounded-lg bg-[#064E3B] px-3.5 py-2 text-xs font-medium text-white transition hover:bg-[#15803D] dark:bg-[#15803D] dark:hover:bg-[#064E3B] sm:min-h-[34px]"
                >
                  <Icon name="monitor" size={14} /> Layar Pantau
                </button>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                {cameras.map((camera) => (
                  <CameraCard
                    key={camera.id}
                    camera={camera}
                    quality={(cameraSettings[camera.id] ?? initialCameraSettings["cam-1"]).quality}
                    reconnecting={reconnectingId === camera.id}
                    onFocus={() => {
                      setMonitorWallView(camera.id);
                      setMonitorWallPaused(false);
                      setMonitorWallOpen(true);
                    }}
                    onSnapshot={(videoEl) => {
                      const ok = captureVideoSnapshot(
                        videoEl,
                        thumbnails[camera.id],
                        "foto",
                        camera.name,
                      );
                      setToast(
                        ok
                          ? `Foto ${camera.name} berhasil disimpan`
                          : "Tunggu video tampil dulu untuk menyimpan foto",
                      );
                    }}
                    onLogIncident={(videoEl) => {
                      setIncidentCamera(camera);
                      setIncidentSnapshot(
                        captureVideoDataUrl(videoEl, 640) || thumbnails[camera.id] || null,
                      );
                      setIncidentNote("");
                    }}
                    onThumbnail={(dataUrl) =>
                      setThumbnails((prev) => ({ ...prev, [camera.id]: dataUrl }))
                    }
                    onRetry={() => handleRetryCamera(camera)}
                  />
                ))}
              </div>

              <section className="overflow-hidden rounded-xl border border-black/[0.08] bg-white dark:border-white/[0.08] dark:bg-[#111827]">
                <div className="flex items-center justify-between gap-2 border-b border-black/[0.06] px-4 py-2.5 dark:border-white/[0.06]">
                  <div className="flex items-center gap-2">
                    <h2 className="text-[13px] font-semibold text-[#111827] dark:text-white">
                      Aktivitas Terbaru
                    </h2>
                    <span className="text-xs text-slate-400 dark:text-slate-500">Hari ini</span>
                  </div>
                  <button
                    onClick={() => navigateTo("Notifikasi")}
                    className="flex min-h-[36px] items-center gap-1 rounded-lg px-2 text-xs font-medium text-slate-600 transition hover:bg-black/[0.04] hover:text-[#064E3B] dark:text-slate-400 dark:hover:bg-white/[0.06] dark:hover:text-[#FACC15] sm:min-h-[30px]"
                  >
                    Lihat semua <Icon name="chevron" size={14} />
                  </button>
                </div>

                <div
                  className={`grid divide-y divide-black/[0.06] dark:divide-white/[0.06] sm:grid-cols-2 sm:divide-y-0 sm:divide-x ${
                    activities.length >= 4 ? "xl:grid-cols-4" : "lg:grid-cols-3"
                  }`}
                >
                  {activities.slice(0, 4).map((activity) => (
                    <div key={activity.id} className="flex items-center gap-3 px-4 py-3">
                      <div
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${activity.color}`}
                      >
                        <Icon name={activity.icon} size={15} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[13px] font-medium text-[#111827] dark:text-slate-100">
                          {activity.title}
                        </p>
                        <p className="mt-0.5 truncate text-[11px] text-slate-500 dark:text-slate-400">
                          {activity.detail}
                        </p>
                      </div>
                      <span className="shrink-0 text-[11px] font-medium tabular-nums text-slate-400 dark:text-slate-500">
                        {activity.time}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            </section>
          )}

          {activeNav === "Rekaman" && (
            <section className="space-y-4">
              <div className="grid gap-4 rounded-xl border border-black/[0.08] bg-white p-4 dark:border-white/[0.08] dark:bg-[#111827] lg:grid-cols-[1fr_1.35fr_auto] lg:items-end">
                <SelectDropdown
                  label="Kamera"
                  value={playbackCameraId}
                  options={cameras.map((cam) => ({
                    value: cam.id,
                    label: `${cam.code} - ${cam.name}`,
                  }))}
                  onChange={(val) => {
                    setPlaybackCameraId(val);
                    setDvrPlaying(false);
                    setDvrReloadKey((k) => k + 1);
                  }}
                />

                <div>
                  <span className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                    Tanggal
                  </span>
                  <div className="mt-1.5 flex flex-wrap items-center gap-2">
                    <div
                      className="inline-flex items-center rounded-lg bg-[#F2F4F3] p-1 dark:bg-[#161D27]"
                      role="group"
                      aria-label="Pilihan cepat tanggal"
                    >
                      <button
                        type="button"
                        onClick={() => setPlaybackDate(todayStr)}
                        className={`min-h-[34px] rounded-md px-3 py-1 text-xs font-medium transition ${
                          playbackDate === todayStr
                            ? "bg-white text-[#064E3B] shadow-xs dark:bg-[#FACC15] dark:text-[#111827]"
                            : "text-slate-600 hover:text-[#111827] dark:text-slate-400 dark:hover:text-white"
                        }`}
                      >
                        Hari Ini
                      </button>
                      <button
                        type="button"
                        onClick={() => setPlaybackDate(yesterdayStr)}
                        className={`min-h-[34px] rounded-md px-3 py-1 text-xs font-medium transition ${
                          playbackDate === yesterdayStr
                            ? "bg-white text-[#064E3B] shadow-xs dark:bg-[#FACC15] dark:text-[#111827]"
                            : "text-slate-600 hover:text-[#111827] dark:text-slate-400 dark:hover:text-white"
                        }`}
                      >
                        Kemarin
                      </button>
                    </div>
                    <DatePickerDropdown
                      value={playbackDate}
                      todayStr={todayStr}
                      onChange={setPlaybackDate}
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setDvrReloadKey((k) => k + 1);
                    setToast("Daftar rekaman terbaru dimuat");
                  }}
                  className="flex min-h-[42px] items-center justify-center gap-2 rounded-lg border border-black/[0.1] bg-white px-4 py-2 text-xs font-medium text-[#111827] transition hover:bg-black/[0.03] dark:border-white/[0.1] dark:bg-[#161D27] dark:text-slate-200 dark:hover:bg-white/[0.06]"
                >
                  <Icon name="refresh" size={14} /> Muat ulang
                </button>
              </div>

              <div className="overflow-hidden rounded-xl border border-black/[0.08] bg-white dark:border-white/[0.08] dark:bg-[#111827]">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/[0.06] px-4 py-2.5 dark:border-white/[0.06]">
                  <div className="flex items-center gap-2">
                    <Icon name="cctv" size={15} className="text-[#064E3B] dark:text-slate-400" />
                    <h2 className="text-[13px] font-medium text-[#111827] dark:text-white">
                      {playbackCamera.name}
                    </h2>
                    {isTodaySelected ? (
                      <span className="text-xs tabular-nums text-slate-500 dark:text-slate-400">
                        {currentCamDvr?.startTime && currentCamDvr?.endTime
                          ? `• ${formatClockWib(currentCamDvr.startTime)} - ${formatClockWib(currentCamDvr.endTime)} WIB • ${formatDurationReadable(currentCamDvr.durationSec)}`
                          : `• ${formatDurationReadable(currentCamDvr?.durationSec ?? 0)}`}
                      </span>
                    ) : (
                      <span className="text-xs text-slate-400 dark:text-slate-500">
                        • {formatDateIndonesian(playbackDate)}
                      </span>
                    )}
                  </div>
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Batas 10 menit
                  </span>
                </div>

                {!isTodaySelected ? (
                  <div className="p-10 text-center">
                    <p className="text-sm font-semibold text-[#111827] dark:text-white">
                      Rekaman {formatDateIndonesian(playbackDate)} tidak tersedia
                    </p>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      DVR lokal hanya menyimpan 10 menit terakhir hari ini.
                    </p>
                    <button
                      type="button"
                      onClick={() => setPlaybackDate(todayStr)}
                      className="mt-4 min-h-[40px] rounded-lg bg-[#064E3B] px-5 py-2 text-xs font-medium text-white transition hover:bg-[#15803D] dark:bg-[#15803D] dark:hover:bg-[#064E3B]"
                    >
                      Kembali ke Hari Ini
                    </button>
                  </div>
                ) : !hasDvrSegments ? (
                  <div className="p-10 text-center">
                    <p className="text-sm font-semibold text-[#111827] dark:text-white">
                      Menyiapkan rekaman...
                    </p>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      Menunggu segmen pertama dari {playbackCamera.name}.
                    </p>
                  </div>
                ) : (
                  <>
                    <div
                      className="relative mx-auto max-h-[440px] w-full overflow-hidden bg-[#111827]"
                      style={{ aspectRatio: dvrVideoRatio }}
                    >
                      <video
                        ref={dvrVideoRef}
                        playsInline
                        muted
                        autoPlay
                        width={1280}
                        height={720}
                        onLoadedMetadata={(event) => {
                          const v = event.currentTarget;
                          if (v.videoWidth > 0 && v.videoHeight > 0) {
                            setDvrVideoRatio(`${v.videoWidth} / ${v.videoHeight}`);
                          }
                          if (Number.isFinite(v.duration) && v.duration > 0) {
                            setDvrDuration(v.duration);
                          }
                        }}
                        onDurationChange={(event) => {
                          const d = event.currentTarget.duration;
                          if (Number.isFinite(d) && d > 0) setDvrDuration(d);
                        }}
                        onTimeUpdate={(event) => setDvrCurrentTime(event.currentTarget.currentTime)}
                        onPlay={() => setDvrPlaying(true)}
                        onPause={() => setDvrPlaying(false)}
                        onEnded={() => setDvrPlaying(false)}
                        className="h-full w-full object-contain"
                      />
                    </div>

                    <div className="space-y-3 border-t border-black/[0.06] p-4 dark:border-white/[0.06]">
                      {(() => {
                        const maxSec = Math.max(
                          1,
                          Math.floor(dvrDuration || currentCamDvr?.durationSec || 1),
                        );
                        const clampedSec = Math.min(Math.floor(dvrCurrentTime), maxSec);
                        const progressPct = Math.min(100, Math.max(0, (clampedSec / maxSec) * 100));
                        const seekBy = (delta: number) => {
                          const next = Math.min(maxSec, Math.max(0, dvrCurrentTime + delta));
                          setDvrCurrentTime(next);
                          if (dvrVideoRef.current) dvrVideoRef.current.currentTime = next;
                        };

                        return (
                          <>
                            <div>
                              <div className="mb-1.5 flex items-center justify-between gap-2">
                                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                                  Linimasa
                                </span>
                                <span className="text-xs font-medium tabular-nums text-[#111827] dark:text-[#FACC15]">
                                  {formatDurationMMSS(dvrCurrentTime)} / {formatDurationMMSS(maxSec)}
                                </span>
                              </div>

                              <div className="relative flex h-7 items-center">
                                <div className="pointer-events-none relative h-3.5 w-full overflow-hidden rounded-md bg-[#EAEFED] dark:bg-[#1B2330]">
                                  <div
                                    className="h-full rounded-l-md bg-[#15803D]"
                                    style={{ width: `${progressPct}%` }}
                                  />
                                  <div
                                    className="absolute inset-y-0 w-1 rounded-full bg-[#FACC15]"
                                    style={{ left: `calc(${progressPct}% - 2px)` }}
                                  />
                                </div>
                                <input
                                  type="range"
                                  aria-label="Geser posisi rekaman"
                                  min={0}
                                  max={maxSec}
                                  value={clampedSec}
                                  onChange={(event) => {
                                    const nextSec = Number(event.target.value);
                                    setDvrCurrentTime(nextSec);
                                    if (dvrVideoRef.current) {
                                      dvrVideoRef.current.currentTime = nextSec;
                                    }
                                  }}
                                  className="absolute inset-0 h-full w-full opacity-0"
                                />
                              </div>

                              <div className="mt-1 flex justify-between text-[11px] tabular-nums text-slate-400 dark:text-slate-500">
                                <span>00:00</span>
                                <span>{formatDurationMMSS(Math.floor(maxSec / 2))}</span>
                                <span>{formatDurationMMSS(maxSec)}</span>
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => seekBy(-10)}
                                  aria-label="Mundur 10 detik"
                                  className="flex min-h-[40px] items-center gap-1.5 rounded-lg border border-black/[0.1] bg-white px-3 py-1.5 text-xs font-medium text-[#111827] transition hover:bg-black/[0.03] dark:border-white/[0.1] dark:bg-[#161D27] dark:text-slate-200 dark:hover:bg-white/[0.06] sm:min-h-[34px]"
                                >
                                  <Icon name="rewind" size={14} /> 10d
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    const v = dvrVideoRef.current;
                                    if (!v) return;
                                    if (v.paused) {
                                      v.play().catch(() => {});
                                    } else {
                                      v.pause();
                                    }
                                  }}
                                  className="flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#064E3B] px-4 py-1.5 text-xs font-medium text-white transition hover:bg-[#15803D] dark:bg-[#15803D] dark:hover:bg-[#064E3B] sm:min-h-[34px]"
                                >
                                  <Icon name={dvrPlaying ? "pause" : "play"} size={14} />
                                  {dvrPlaying ? "Jeda" : "Putar"}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => seekBy(10)}
                                  aria-label="Maju 10 detik"
                                  className="flex min-h-[40px] items-center gap-1.5 rounded-lg border border-black/[0.1] bg-white px-3 py-1.5 text-xs font-medium text-[#111827] transition hover:bg-black/[0.03] dark:border-white/[0.1] dark:bg-[#161D27] dark:text-slate-200 dark:hover:bg-white/[0.06] sm:min-h-[34px]"
                                >
                                  10d <Icon name="forward" size={14} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    const ok = captureVideoSnapshot(
                                      dvrVideoRef.current,
                                      thumbnails[playbackCamera.id],
                                      "foto-rekaman",
                                      playbackCamera.name,
                                    );
                                    setToast(
                                      ok
                                        ? `Foto rekaman ${playbackCamera.name} disimpan`
                                        : "Tunggu video tampil dulu untuk menyimpan foto",
                                    );
                                  }}
                                  className="flex min-h-[40px] items-center gap-1.5 rounded-lg border border-black/[0.1] bg-white px-3 py-1.5 text-xs font-medium text-[#111827] transition hover:bg-black/[0.03] dark:border-white/[0.1] dark:bg-[#161D27] dark:text-slate-200 dark:hover:bg-white/[0.06] sm:min-h-[34px]"
                                >
                                  <Icon name="camera" size={14} /> Foto
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setIncidentCamera(playbackCamera);
                                    setIncidentSnapshot(
                                      captureVideoDataUrl(dvrVideoRef.current, 640) ||
                                        thumbnails[playbackCamera.id] ||
                                        null,
                                    );
                                    setIncidentNote(
                                      `Rekaman ${playbackCamera.name} menit ${formatDurationMMSS(dvrCurrentTime)}: `,
                                    );
                                  }}
                                  className="flex min-h-[40px] items-center gap-1.5 rounded-lg border border-black/[0.1] bg-white px-3 py-1.5 text-xs font-medium text-[#111827] transition hover:bg-black/[0.03] dark:border-white/[0.1] dark:bg-[#161D27] dark:text-slate-200 dark:hover:bg-white/[0.06] sm:min-h-[34px]"
                                >
                                  <Icon name="note" size={14} /> Catat
                                </button>
                              </div>
                              <a
                                href={`/cctv-dvr/${playbackCamera.id}/download`}
                                download={`rekaman-${playbackCamera.id}.ts`}
                                onClick={() =>
                                  setToast(`Mengunduh video rekaman ${playbackCamera.name}...`)
                                }
                                className="flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#FACC15] px-4 py-1.5 text-xs font-semibold text-[#111827] transition hover:bg-[#EAB308] sm:min-h-[34px]"
                              >
                                <Icon name="download" size={14} /> Unduh (.ts)
                              </a>
                            </div>
                          </>
                        );
                      })()}
                    </div>
                  </>
                )}
              </div>
            </section>
          )}

          {activeNav === "Notifikasi" && (
            <section className="overflow-hidden rounded-xl border border-black/[0.08] bg-white dark:border-white/[0.08] dark:bg-[#111827]">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/[0.06] px-5 py-3.5 dark:border-white/[0.06]">
                <div className="flex items-center gap-2">
                  <h2 className="text-sm font-semibold text-[#111827] dark:text-white">
                    Riwayat Aktivitas
                  </h2>
                  <span className="text-xs tabular-nums text-slate-400 dark:text-slate-500">
                    ({filteredActivities.length})
                  </span>
                </div>
                <button
                  onClick={() => {
                    setUnreadCount(0);
                    void apiJson("/api/activities/mark-read", { method: "POST" });
                    setToast("Semua notifikasi ditandai sudah dibaca");
                  }}
                  disabled={unreadCount === 0}
                  className="min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-medium text-[#064E3B] transition hover:bg-[#064E3B]/[0.06] disabled:text-slate-400 dark:text-[#FACC15] dark:hover:bg-white/[0.06] dark:disabled:text-slate-600 sm:min-h-[32px]"
                >
                  {unreadCount > 0 ? "Tandai dibaca" : "Sudah dibaca"}
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5 border-b border-black/[0.06] px-5 py-2.5 dark:border-white/[0.06]">
                {["Semua", ...cameras.map((c) => c.name), "Catatan Petugas"].map((filter) => (
                  <button
                    key={filter}
                    onClick={() => setActivityFilter(filter)}
                    className={`min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-medium transition sm:min-h-[32px] ${
                      activityFilter === filter
                        ? "bg-[#064E3B] text-white dark:bg-[#FACC15] dark:text-[#111827]"
                        : "text-slate-600 hover:bg-black/[0.04] hover:text-[#111827] dark:text-slate-400 dark:hover:bg-white/[0.06] dark:hover:text-white"
                    }`}
                  >
                    {filter}
                  </button>
                ))}
              </div>

              {filteredActivities.length === 0 ? (
                <div className="p-10 text-center">
                  <p className="text-sm font-medium text-[#111827] dark:text-slate-200">
                    Belum ada catatan untuk "{activityFilter}"
                  </p>
                  <button
                    onClick={() => setActivityFilter("Semua")}
                    className="mt-3 min-h-[40px] rounded-lg bg-[#064E3B] px-4 py-2 text-xs font-medium text-white dark:bg-[#15803D]"
                  >
                    Tampilkan semua
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-black/[0.06] dark:divide-white/[0.06]">
                  {filteredActivities.map((activity) => (
                    <div key={activity.id} className="flex items-center gap-3.5 px-5 py-3.5">
                      <div
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${activity.color}`}
                      >
                        <Icon name={activity.icon} size={16} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-[#111827] dark:text-white">
                          {activity.title}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                          {activity.detail}
                        </p>
                      </div>
                      <span className="shrink-0 text-xs tabular-nums text-slate-500 dark:text-slate-400">
                        {activity.time} WIB
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {activeNav === "Pengaturan" && (
            <section className="grid items-start gap-5 lg:grid-cols-[320px_minmax(0,1fr)]">
              <div className="space-y-5">
                <aside className="overflow-hidden rounded-xl border border-black/[0.08] bg-white dark:border-white/[0.08] dark:bg-[#111827]">
                  <div className="border-b border-black/[0.06] px-4 py-3 dark:border-white/[0.06]">
                    <h2 className="text-[13px] font-semibold text-[#111827] dark:text-white">
                      Daftar Kamera
                    </h2>
                  </div>
                  <div className="divide-y divide-black/[0.06] dark:divide-white/[0.06]">
                    {cameras.map((camera) => (
                      <button
                        key={camera.id}
                        onClick={() => setSelectedCameraId(camera.id)}
                        className={`flex min-h-[60px] w-full items-center gap-3 px-4 py-3 text-left transition ${
                          selectedCameraId === camera.id
                            ? "bg-[#064E3B]/[0.06] dark:bg-white/[0.06]"
                            : "hover:bg-black/[0.025] dark:hover:bg-white/[0.03]"
                        }`}
                      >
                        <CameraThumb src={thumbnails[camera.id]} className="h-10 w-14" />
                        <div className="min-w-0 flex-1">
                          <p
                            className={`truncate text-[13px] font-medium ${
                              selectedCameraId === camera.id
                                ? "text-[#064E3B] dark:text-[#FACC15]"
                                : "text-[#111827] dark:text-slate-100"
                            }`}
                          >
                            {camera.name}
                          </p>
                          <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                            {camera.code}
                          </p>
                        </div>
                        <span
                          className={`h-2 w-2 shrink-0 rounded-full ${camera.online ? "bg-[#15803D] dark:bg-[#FACC15]" : "bg-red-600 dark:bg-red-400"}`}
                          aria-hidden="true"
                        />
                      </button>
                    ))}
                  </div>
                </aside>

                <div className="overflow-hidden rounded-xl border border-black/[0.08] bg-white dark:border-white/[0.08] dark:bg-[#111827]">
                  <div className="border-b border-black/[0.06] px-4 py-3 dark:border-white/[0.06]">
                    <h2 className="text-[13px] font-semibold text-[#111827] dark:text-white">
                      Umum NVR
                    </h2>
                  </div>
                  <div className="divide-y divide-black/[0.06] dark:divide-white/[0.06]">
                    {[
                      {
                        title: "Rekam otomatis (10 menit)",
                        detail: "Simpan rekaman bergulir otomatis",
                        value: recordingEnabled,
                        onToggle: () => {
                          const next = !recordingEnabled;
                          setRecordingEnabled(next);
                          void apiJson("/api/settings", {
                            method: "PUT",
                            body: JSON.stringify({ recordingEnabled: next }),
                          });
                          setToast(`Rekam otomatis ${next ? "diaktifkan" : "dinonaktifkan"}`);
                        },
                      },
                      {
                        title: "Notifikasi gerakan",
                        detail: "Pemberitahuan saat ada aktivitas",
                        value: notificationsEnabled,
                        onToggle: () => {
                          const next = !notificationsEnabled;
                          setNotificationsEnabled(next);
                          void apiJson("/api/settings", {
                            method: "PUT",
                            body: JSON.stringify({ notificationsEnabled: next }),
                          });
                          setToast(
                            `Notifikasi deteksi gerakan ${next ? "diaktifkan" : "dinonaktifkan"}`,
                          );
                        },
                      },
                    ].map((setting) => (
                      <div
                        key={setting.title}
                        className="flex items-center justify-between gap-3 px-4 py-3.5"
                      >
                        <div className="min-w-0">
                          <p className="text-[13px] font-medium text-[#111827] dark:text-white">
                            {setting.title}
                          </p>
                          <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                            {setting.detail}
                          </p>
                        </div>
                        <button
                          role="switch"
                          aria-checked={setting.value}
                          onClick={setting.onToggle}
                          className={`relative h-6 w-11 shrink-0 rounded-full transition ${setting.value ? "bg-[#15803D]" : "bg-slate-300 dark:bg-slate-600"}`}
                          aria-label={setting.title}
                        >
                          <span
                            className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition ${setting.value ? "left-[22px]" : "left-0.5"}`}
                          />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-black/[0.08] bg-white dark:border-white/[0.08] dark:bg-[#111827]">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/[0.06] px-5 py-3.5 dark:border-white/[0.06]">
                  <div className="flex items-center gap-2">
                    <Icon name="cctv" size={16} className="text-[#064E3B] dark:text-slate-400" />
                    <h3 className="text-[15px] font-semibold text-[#111827] dark:text-white">
                      <span className="font-normal text-slate-500 dark:text-slate-400">
                        {selectedCamera.code} /{" "}
                      </span>
                      {selectedCamera.name}
                    </h3>
                    <span
                      className={`h-2 w-2 rounded-full ${selectedCamera.online ? "bg-[#15803D] dark:bg-[#FACC15]" : "bg-red-600"}`}
                      title={selectedCamera.online ? "Terhubung" : "Terputus"}
                    />
                  </div>
                  <button
                    type="button"
                    disabled={savingSource}
                    onClick={() => void handleSaveCameraConfig()}
                    className="min-h-[40px] rounded-lg bg-[#064E3B] px-4 py-1.5 text-xs font-medium text-white transition hover:bg-[#15803D] disabled:opacity-60 dark:bg-[#15803D] dark:hover:bg-[#064E3B] sm:min-h-[34px]"
                  >
                    {savingSource ? "Menyimpan..." : "Simpan"}
                  </button>
                </div>

                <div className="space-y-5 p-5">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="block">
                      <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                        Nama kamera
                      </span>
                      <input
                        type="text"
                        value={draftName}
                        onChange={(event) => setDraftName(event.target.value)}
                        placeholder="Nama titik kamera"
                        className="mt-1.5 min-h-[42px] w-full rounded-lg border border-black/[0.1] bg-white px-3 py-2 text-sm text-[#111827] placeholder:text-slate-400 dark:border-white/[0.1] dark:bg-[#161D27] dark:text-slate-100 dark:placeholder:text-slate-500"
                      />
                    </label>
                    <label className="block">
                      <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                        Lokasi pemasangan
                      </span>
                      <input
                        type="text"
                        value={draftLocation}
                        onChange={(event) => setDraftLocation(event.target.value)}
                        placeholder="Lokasi kamera"
                        className="mt-1.5 min-h-[42px] w-full rounded-lg border border-black/[0.1] bg-white px-3 py-2 text-sm text-[#111827] placeholder:text-slate-400 dark:border-white/[0.1] dark:bg-[#161D27] dark:text-slate-100 dark:placeholder:text-slate-500"
                      />
                    </label>
                  </div>

                  <label className="block">
                    <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                      URL Sumber HLS (.m3u8)
                    </span>
                    <input
                      type="url"
                      value={draftSourceUrl}
                      onChange={(event) => setDraftSourceUrl(event.target.value)}
                      placeholder="https://.../stream.m3u8"
                      className="mt-1.5 min-h-[42px] w-full rounded-lg border border-black/[0.1] bg-white px-3 py-2 font-mono text-xs text-[#111827] placeholder:text-slate-400 dark:border-white/[0.1] dark:bg-[#161D27] dark:text-slate-100 dark:placeholder:text-slate-500"
                    />
                  </label>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <SelectDropdown
                      label="Kualitas video"
                      value={activeCamSetting.quality}
                      options={[
                        { value: "720p", label: "Standar (HD 720p)" },
                        { value: "1080p", label: "Jelas (Full HD 1080p)" },
                        { value: "4K", label: "Sangat Jelas (4K)" },
                      ]}
                      onChange={(val) => updateSelectedCameraSetting("quality", val)}
                    />
                    <SelectDropdown
                      label="Mode perekaman"
                      value={activeCamSetting.recordingMode}
                      options={[
                        { value: "Rekam 24 jam", label: "Rekam 24 jam" },
                        { value: "Hanya saat ada gerakan", label: "Hanya saat ada gerakan" },
                        { value: "Jadwal malam (18:00 - 06:00)", label: "Jadwal malam (18:00 - 06:00)" },
                      ]}
                      onChange={(val) => updateSelectedCameraSetting("recordingMode", val)}
                    />
                  </div>

                  <div className="divide-y divide-black/[0.06] border-t border-black/[0.06] pt-1 dark:divide-white/[0.06] dark:border-white/[0.06]">
                    {[
                      {
                        title: "Deteksi gerakan",
                        detail: "Catat otomatis saat ada pergerakan",
                        value: activeCamSetting.motionDetection,
                        onToggle: () =>
                          updateSelectedCameraSetting(
                            "motionDetection",
                            !activeCamSetting.motionDetection,
                          ),
                      },
                      {
                        title: "Mode malam (IR)",
                        detail: "Gambar tetap jelas saat gelap",
                        value: activeCamSetting.nightVision,
                        onToggle: () =>
                          updateSelectedCameraSetting("nightVision", !activeCamSetting.nightVision),
                      },
                    ].map((setting) => (
                      <div
                        key={setting.title}
                        className="flex items-center justify-between gap-3 py-3.5"
                      >
                        <div>
                          <p className="text-[13px] font-medium text-[#111827] dark:text-white">
                            {setting.title}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                            {setting.detail}
                          </p>
                        </div>
                        <button
                          role="switch"
                          aria-checked={setting.value}
                          onClick={setting.onToggle}
                          className={`relative h-6 w-11 shrink-0 rounded-full transition ${
                            setting.value ? "bg-[#15803D]" : "bg-slate-300 dark:bg-slate-600"
                          }`}
                          aria-label={setting.title}
                        >
                          <span
                            className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition ${
                              setting.value ? "left-[22px]" : "left-0.5"
                            }`}
                          />
                        </button>
                      </div>
                    ))}
                  </div>

                  <label className="block border-t border-black/[0.06] pt-4 dark:border-white/[0.06]">
                    <span className="flex items-center justify-between text-xs font-medium text-slate-600 dark:text-slate-400">
                      Kepekaan deteksi gerakan
                      <span className="font-semibold tabular-nums text-[#111827] dark:text-[#FACC15]">
                        {activeCamSetting.motionSensitivity}%
                      </span>
                    </span>
                    <input
                      type="range"
                      min="10"
                      max="100"
                      step="10"
                      value={activeCamSetting.motionSensitivity}
                      onChange={(event) =>
                        updateSelectedCameraSetting("motionSensitivity", Number(event.target.value))
                      }
                      className="mt-2.5 h-1.5 w-full accent-[#15803D] dark:accent-[#FACC15]"
                    />
                    <span className="mt-1 flex justify-between text-[11px] text-slate-400 dark:text-slate-500">
                      <span>Rendah</span>
                      <span>Tinggi</span>
                    </span>
                  </label>
                </div>
              </div>
            </section>
          )}

          {activeNav === "Bantuan" && (
            <section className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                {(
                  [
                    {
                      step: "01",
                      icon: "alert" as IconName,
                      title: "Kejadian mencurigakan",
                      detail:
                        "Tekan ikon Foto dan Catat pada header kamera, lalu laporkan ke perangkat desa atau Satlinmas.",
                    },
                    {
                      step: "02",
                      icon: "history" as IconName,
                      title: "Putar & unduh rekaman",
                      detail:
                        "Buka menu Rekaman, pilih kamera dan waktu, lalu klik Putar atau Unduh (.ts).",
                    },
                    {
                      step: "03",
                      icon: "refresh" as IconName,
                      title: "Kamera terputus",
                      detail:
                        "Kartu memori lokal tetap merekam. Cek kabel jaringan lalu tekan Cek ulang.",
                    },
                    {
                      step: "04",
                      icon: "settings" as IconName,
                      title: "Perawatan rutin",
                      detail:
                        "Bersihkan lensa berkala, periksa daya NVR, dan pantau kapasitas di Status Sistem.",
                    },
                  ] as const
                ).map((item) => (
                  <article
                    key={item.step}
                    className="flex gap-4 rounded-xl border border-black/[0.08] bg-white p-5 dark:border-white/[0.08] dark:bg-[#111827]"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#064E3B]/[0.08] text-[#064E3B] dark:bg-white/[0.06] dark:text-[#FACC15]">
                      <Icon name={item.icon} size={18} />
                    </div>
                    <div className="min-w-0">
                      <span className="text-[11px] font-medium tabular-nums text-slate-400 dark:text-slate-500">
                        Langkah {item.step}
                      </span>
                      <h2 className="mt-0.5 text-[15px] font-semibold text-[#111827] dark:text-white">
                        {item.title}
                      </h2>
                      <p className="mt-1 text-[13px] leading-relaxed text-slate-600 dark:text-slate-400">
                        {item.detail}
                      </p>
                    </div>
                  </article>
                ))}
              </div>

              <div className="grid divide-y divide-black/[0.06] overflow-hidden rounded-xl border border-black/[0.08] bg-white dark:divide-white/[0.06] dark:border-white/[0.08] dark:bg-[#111827] sm:grid-cols-3 sm:divide-y-0 sm:divide-x">
                {(
                  [
                    { label: "Buka Rekaman", nav: "Rekaman", icon: "history" as IconName },
                    { label: "Atur Kamera", nav: "Pengaturan", icon: "settings" as IconName },
                    { label: "Cek Status Sistem", nav: "Status Sistem", icon: "shield" as IconName },
                  ] as const
                ).map((shortcut) => (
                  <button
                    key={shortcut.nav}
                    type="button"
                    onClick={() => navigateTo(shortcut.nav)}
                    className="flex min-h-[48px] items-center justify-between px-4 py-3 text-xs font-medium text-[#111827] transition hover:bg-black/[0.03] dark:text-slate-200 dark:hover:bg-white/[0.04]"
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon
                        name={shortcut.icon}
                        size={15}
                        className="text-[#064E3B] dark:text-[#FACC15]"
                      />
                      {shortcut.label}
                    </span>
                    <Icon name="chevron" size={14} className="text-slate-400" />
                  </button>
                ))}
              </div>
            </section>
          )}

          {activeNav === "Status Sistem" && (
            <section className="grid gap-4 lg:grid-cols-2">
              <div className="rounded-xl border border-black/[0.08] bg-white p-5 dark:border-white/[0.08] dark:bg-[#111827]">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-[13px] font-semibold text-[#111827] dark:text-white">
                    Penyimpanan NVR
                  </h2>
                  <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500">
                    Simulasi
                  </span>
                </div>
                <p className="mt-3 text-3xl font-semibold tracking-tight tabular-nums text-[#111827] dark:text-white">
                  1.4 TB{" "}
                  <span className="text-xs font-normal text-slate-500 dark:text-slate-400">
                    / 2 TB terpakai
                  </span>
                </p>
                <div
                  className="mt-4 h-2 overflow-hidden rounded-full bg-black/[0.06] dark:bg-white/[0.08]"
                  role="progressbar"
                  aria-valuenow={72}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label="Penyimpanan NVR terpakai 72 persen"
                >
                  <div className="h-full w-[72%] rounded-full bg-[#EAB308]" />
                </div>
                <div className="mt-2 flex justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span>72% terpakai</span>
                  <span>580 GB tersedia</span>
                </div>
              </div>

              <div className="rounded-xl border border-black/[0.08] bg-white p-5 dark:border-white/[0.08] dark:bg-[#111827]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-[13px] font-semibold text-[#111827] dark:text-white">
                    Buffer DVR Lokal
                  </h2>
                  <span className="text-xs font-medium text-[#15803D] dark:text-[#FACC15]">
                    {recordingEnabled ? "Aktif" : "Mati"}
                  </span>
                </div>
                <p className="mt-3 text-3xl font-semibold tracking-tight tabular-nums text-[#111827] dark:text-white">
                  {formatDurationReadable(totalDvrSec)}
                </p>
                <ul className="mt-3 divide-y divide-black/[0.06] text-xs dark:divide-white/[0.06]">
                  {cameras.map((camera) => (
                    <li key={camera.id} className="flex justify-between py-2">
                      <span className="text-slate-500 dark:text-slate-400">{camera.name}</span>
                      <span className="font-medium tabular-nums text-[#111827] dark:text-white">
                        {formatDurationReadable(dvrStatus[camera.id]?.durationSec ?? 0)}
                      </span>
                    </li>
                  ))}
                </ul>
                <button
                  onClick={() => navigateTo("Pengaturan")}
                  className="mt-2 min-h-[36px] text-xs font-medium text-[#064E3B] hover:text-[#15803D] dark:text-[#FACC15] dark:hover:text-[#EAB308]"
                >
                  Ubah pengaturan
                </button>
              </div>

              <div className="overflow-hidden rounded-xl border border-black/[0.08] bg-white dark:border-white/[0.08] dark:bg-[#111827] lg:col-span-2">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/[0.06] px-5 py-3.5 dark:border-white/[0.06]">
                  <h2 className="text-[13px] font-semibold text-[#111827] dark:text-white">
                    Kondisi Kamera &amp; Kartu Memori
                  </h2>
                  <span className="text-xs tabular-nums text-slate-500 dark:text-slate-400">
                    {cameras.length - offlineCount}/{cameras.length} terhubung
                  </span>
                </div>
                <div className="divide-y divide-black/[0.06] dark:divide-white/[0.06]">
                  {cameras.map((camera) => (
                    <div
                      key={camera.id}
                      className="flex flex-wrap items-center gap-4 px-5 py-3.5"
                    >
                      <CameraThumb src={thumbnails[camera.id]} className="h-[46px] w-[72px]" />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-[#111827] dark:text-white">
                          {camera.name}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                          {camera.code} • {camera.location}
                        </p>
                      </div>
                      <span
                        className={`flex items-center gap-1.5 text-xs font-medium ${
                          camera.online
                            ? "text-[#15803D] dark:text-emerald-300"
                            : "text-red-700 dark:text-red-300"
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${camera.online ? "bg-[#15803D] dark:bg-[#FACC15]" : "bg-red-600 dark:bg-red-400"}`}
                          aria-hidden="true"
                        />
                        {camera.online ? "Terhubung" : "Terputus"}
                      </span>
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        SD: {camera.sdCard}
                      </span>
                      <div className="flex flex-wrap gap-2">
                        <button
                          onClick={() => {
                            toggleCameraConnection(camera.id);
                            setToast(
                              camera.online
                                ? `Simulasi: ${camera.name} terputus`
                                : `Simulasi: ${camera.name} tersambung kembali`,
                            );
                          }}
                          className={`min-h-[40px] rounded-lg border px-3 py-1.5 text-xs font-medium transition sm:min-h-[34px] ${
                            camera.online
                              ? "border-red-200 text-red-700 hover:bg-red-50 dark:border-red-500/30 dark:text-red-300 dark:hover:bg-red-500/15"
                              : "border-[#15803D] text-[#064E3B] hover:bg-[#15803D]/10 dark:text-emerald-200"
                          }`}
                        >
                          {camera.online ? "Uji putus" : "Sambungkan"}
                        </button>
                        <button
                          onClick={() => {
                            setSelectedCameraId(camera.id);
                            navigateTo("Pengaturan");
                          }}
                          className="min-h-[40px] rounded-lg border border-black/[0.1] px-3.5 py-1.5 text-xs font-medium text-[#111827] transition hover:bg-black/[0.04] dark:border-white/[0.1] dark:text-slate-200 dark:hover:bg-white/[0.06] sm:min-h-[34px]"
                        >
                          Atur
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}
        </div>
      </main>

      {/* Mode Layar Pantau (Full Screen PC Monitor + Fokus 1 Kamera) */}
      {monitorWallOpen && (
        <div
          ref={monitorWallRef}
          role="dialog"
          aria-modal="true"
          aria-label="Mode Layar Pantau CCTV"
          className="fixed inset-0 z-[55] flex flex-col bg-[#0B0F14] text-slate-100"
        >
          <header className="flex min-h-[56px] flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] bg-[#0F141B] px-4 py-2 sm:px-6">
            <div className="flex items-center gap-2.5">
              <Icon name="monitor" size={16} className="text-[#FACC15]" />
              <span className="text-sm font-semibold tracking-tight text-white">Layar Pantau</span>
              <div className="hidden h-9 items-center gap-2 rounded-full border border-white/[0.08] bg-[#161D27] px-3.5 text-xs sm:flex">
                <Icon name="calendar" size={13} className="text-slate-400" />
                <span className="font-medium tabular-nums text-slate-100">
                  {time} <span className="text-slate-400">WIB</span>
                </span>
              </div>
            </div>

            <div
              className="flex flex-wrap items-center gap-1 rounded-full border border-white/[0.08] bg-[#161D27] p-1"
              role="group"
              aria-label="Pilih tampilan kamera"
            >
              <button
                type="button"
                onClick={() => setMonitorWallView("all")}
                aria-pressed={monitorWallView === "all"}
                className={`min-h-[32px] rounded-full px-3.5 py-1 text-xs font-medium transition ${
                  monitorWallView === "all"
                    ? "bg-[#FACC15] text-[#111827]"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                2 Kamera
              </button>
              {cameras.map((cam) => (
                <button
                  key={cam.id}
                  type="button"
                  onClick={() => setMonitorWallView(cam.id)}
                  aria-pressed={monitorWallView === cam.id}
                  className={`min-h-[32px] rounded-full px-3.5 py-1 text-xs font-medium transition ${
                    monitorWallView === cam.id
                      ? "bg-[#FACC15] text-[#111827]"
                      : "text-slate-300 hover:text-white"
                  }`}
                >
                  {cam.code}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setMonitorWallPaused((prev) => !prev)}
                className="flex h-9 items-center gap-1.5 rounded-full border border-white/[0.08] bg-[#161D27] px-3.5 text-xs font-medium text-slate-200 transition hover:border-white/[0.18] hover:text-white"
              >
                <Icon name={monitorWallPaused ? "play" : "pause"} size={14} />
                <span className="hidden sm:inline">{monitorWallPaused ? "Lanjut" : "Jeda"}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  if (document.fullscreenElement) {
                    void document.exitFullscreen();
                  } else {
                    void monitorWallRef.current?.requestFullscreen?.();
                  }
                }}
                className="flex h-9 items-center gap-1.5 rounded-full border border-white/[0.08] bg-[#161D27] px-3.5 text-xs font-medium text-slate-200 transition hover:border-white/[0.18] hover:text-white"
              >
                <Icon name="expand" size={14} />
                <span className="hidden sm:inline">Layar Penuh</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  if (document.fullscreenElement) {
                    void document.exitFullscreen();
                  }
                  setMonitorWallOpen(false);
                }}
                className="flex h-9 items-center gap-1.5 rounded-full bg-[#15803D] px-4 text-xs font-medium text-white transition hover:bg-[#064E3B]"
              >
                <Icon name="close" size={14} /> Keluar
              </button>
            </div>
          </header>

          <div
            className={`grid min-h-0 flex-1 gap-3 p-3 ${
              monitorWallView === "all" ? "grid-cols-1 md:grid-cols-2" : "grid-cols-1"
            }`}
          >
            {(monitorWallView === "all"
              ? cameras
              : cameras.filter((c) => c.id === monitorWallView)
            ).map((camera) => (
              <MonitorWallTile
                key={camera.id}
                camera={camera}
                paused={monitorWallPaused}
                reconnecting={reconnectingId === camera.id}
                isSingleView={monitorWallView !== "all"}
                onSelectSingle={() => setMonitorWallView(camera.id)}
                onSnapshot={(videoEl) => {
                  const ok = captureVideoSnapshot(
                    videoEl,
                    thumbnails[camera.id],
                    "foto",
                    camera.name,
                  );
                  setToast(
                    ok
                      ? `Foto ${camera.name} berhasil disimpan`
                      : "Tunggu video tampil dulu untuk menyimpan foto",
                  );
                }}
                onLogIncident={(videoEl) => {
                  setIncidentCamera(camera);
                  setIncidentSnapshot(
                    captureVideoDataUrl(videoEl, 640) || thumbnails[camera.id] || null,
                  );
                  setIncidentNote("");
                }}
                onThumbnail={(dataUrl) =>
                  setThumbnails((prev) => ({ ...prev, [camera.id]: dataUrl }))
                }
                onRetry={() => handleRetryCamera(camera)}
              />
            ))}
          </div>
        </div>
      )}

      {/* Modal Catat Kejadian */}
      {incidentCamera && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Catat kejadian jaga"
          className="fixed inset-0 z-[65] flex items-center justify-center bg-black/65 p-4"
        >
          <form
            onSubmit={handleSaveIncident}
            className="w-full max-w-lg rounded-xl border border-black/[0.08] bg-white p-5 shadow-2xl dark:border-white/[0.1] dark:bg-[#111827]"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-[#111827] dark:text-white">
                  Catat Kejadian
                </h2>
                <p className="mt-0.5 text-xs tabular-nums text-slate-500 dark:text-slate-400">
                  {incidentCamera.name} • {shortTime} WIB
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIncidentCamera(null)}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-black/[0.05] dark:text-slate-400 dark:hover:bg-white/[0.08]"
                aria-label="Tutup form catatan"
              >
                <Icon name="close" size={17} />
              </button>
            </div>

            <div className="mt-4 overflow-hidden rounded-lg border border-black/[0.08] bg-[#111827] dark:border-white/[0.08]">
              {incidentSnapshot ? (
                <img
                  src={incidentSnapshot}
                  alt={`Cuplikan ${incidentCamera.name}`}
                  width={480}
                  height={270}
                  className="aspect-video max-h-48 w-full object-contain"
                />
              ) : (
                <div className="flex h-36 flex-col items-center justify-center gap-2 text-slate-300">
                  <Icon name="cctv" size={24} />
                  <span className="text-xs font-medium">Cuplikan stream belum tersedia</span>
                </div>
              )}
            </div>

            <label className="mt-4 block">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                Keterangan
              </span>
              <textarea
                rows={3}
                value={incidentNote}
                onChange={(event) => setIncidentNote(event.target.value)}
                placeholder="Contoh: Motor berhenti lama di depan gerbang"
                className="mt-1.5 w-full rounded-lg border border-black/[0.1] bg-white p-3 text-sm text-[#111827] placeholder:text-slate-400 dark:border-white/[0.1] dark:bg-[#161D27] dark:text-slate-100 dark:placeholder:text-slate-500"
              />
            </label>

            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIncidentCamera(null)}
                className="min-h-[40px] rounded-lg border border-black/[0.1] px-4 py-2 text-xs font-medium text-[#111827] hover:bg-black/[0.04] dark:border-white/[0.1] dark:text-slate-200 dark:hover:bg-white/[0.06] sm:min-h-[34px]"
              >
                Batal
              </button>
              <button
                type="submit"
                className="min-h-[40px] rounded-lg bg-[#064E3B] px-5 py-2 text-xs font-medium text-white hover:bg-[#15803D] dark:bg-[#15803D] dark:hover:bg-[#064E3B] sm:min-h-[34px]"
              >
                Simpan
              </button>
            </div>
          </form>
        </div>
      )}

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 z-[70] flex -translate-x-1/2 items-center gap-2.5 rounded-full border border-white/[0.1] bg-[#111827] px-4 py-2 text-xs font-medium text-white shadow-lg dark:bg-[#161D27]"
        >
          <span className="h-2 w-2 rounded-full bg-[#FACC15]" aria-hidden="true" />
          {toast}
        </div>
      )}
    </div>
  );
}
