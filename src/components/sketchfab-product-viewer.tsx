"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";

type Camera = { position: number[]; target: number[] };
type Angle = { id: string; labelFa: string; labelEn: string; position: number[]; target: number[] };
type Shot = Angle & { image: string };

type ViewerApi = {
  addEventListener(event: string, callback: (data?: unknown) => void): void;
  setBackground(options: { color?: number[]; transparent?: boolean }, callback?: (error: unknown) => void): void;
  getCameraLookAt(callback: (error: unknown, camera: Camera) => void): void;
  setCameraLookAt(position: number[], target: number[], duration?: number, callback?: (error: unknown) => void): void;
  getScreenShot(width: number, height: number, mimeType: string, callback: (error: unknown, image: string) => void): void;
  setUserInteraction(enable: boolean, callback?: (error: unknown) => void): void;
};
type SketchfabClient = {
  init(uid: string, options: {
    autostart?: number;
    ui_controls?: number;
    ui_infos?: number;
    ui_hint?: number;
    ui_annotations?: number;
    success: (api: ViewerApi) => void;
    error: () => void;
  }): void;
};
type SketchfabConstructor = new (version: string, iframe: HTMLIFrameElement) => SketchfabClient;

declare global {
  interface Window { Sketchfab?: SketchfabConstructor }
}

let viewerApiPromise: Promise<void> | null = null;
function loadViewerApi(): Promise<void> {
  if (typeof window === "undefined" || window.Sketchfab) return Promise.resolve();
  if (viewerApiPromise) return viewerApiPromise;
  viewerApiPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>('script[data-pixelva-sketchfab-api="true"]');
    if (existing) {
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener("error", () => reject(new Error("Sketchfab API failed to load")), { once: true });
      return;
    }
    const script = document.createElement("script");
    script.src = "https://static.sketchfab.com/api/sketchfab-viewer-1.12.1.js";
    script.async = true;
    script.dataset.pixelvaSketchfabApi = "true";
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Sketchfab API failed to load"));
    document.head.appendChild(script);
  });
  return viewerApiPromise;
}

function wait(ms: number) {
  return new Promise<void>((resolve) => window.setTimeout(resolve, ms));
}

function rotateY(vector: number[], angle: number): number[] {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return [vector[0] * c + vector[2] * s, vector[1], -vector[0] * s + vector[2] * c];
}

function makeAngles(camera: Camera): Angle[] {
  const target = camera.target;
  const frontVector = camera.position.map((value, i) => value - target[i]);
  const radius = Math.hypot(...frontVector) || 1;
  const views = [
    { id: "front", labelFa: "نمای جلو", labelEn: "Front", vector: frontVector },
    { id: "right", labelFa: "نمای راست", labelEn: "Right", vector: rotateY(frontVector, Math.PI / 2) },
    { id: "back", labelFa: "نمای پشت", labelEn: "Back", vector: rotateY(frontVector, Math.PI) },
    { id: "left", labelFa: "نمای چپ", labelEn: "Left", vector: rotateY(frontVector, -Math.PI / 2) },
    { id: "three-quarter", labelFa: "نمای سه‌رخ", labelEn: "3/4 view", vector: rotateY(frontVector, Math.PI / 4).map((value, i) => i === 1 ? value + radius * 0.16 : value) },
  ];
  return views.map((view) => ({
    id: view.id,
    labelFa: view.labelFa,
    labelEn: view.labelEn,
    position: target.map((value, i) => value + view.vector[i]),
    target,
  }));
}

function scaleCamera(camera: Camera, factor: number): number[] {
  return camera.target.map((value, i) => value + (camera.position[i] - value) * factor);
}

export default function SketchfabProductViewer({
  modelUrl,
  previewUrl,
  title,
  compact = false,
  allowSnapshots = false,
  isFa = true,
}: {
  modelUrl: string;
  previewUrl?: string | null;
  title: string;
  compact?: boolean;
  allowSnapshots?: boolean;
  isFa?: boolean;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const apiRef = useRef<ViewerApi | null>(null);
  const baseCameraRef = useRef<Camera | null>(null);
  const anglesRef = useRef<Angle[]>([]);
  const lastZoomRef = useRef(1);
  const programmaticMoveRef = useRef(false);
  const [active, setActive] = useState(!compact);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [shots, setShots] = useState<Shot[]>([]);
  const [angles, setAngles] = useState<Angle[]>([]);
  const [selectedAngle, setSelectedAngle] = useState("front");
  const [preparing, setPreparing] = useState(false);
  const [viewerKey, setViewerKey] = useState(0);

  const match = modelUrl.match(/\/models\/([a-f0-9]{32})/i);
  const uid = match?.[1];

  useEffect(() => {
    if (!compact || !hostRef.current) return;
    const element = hostRef.current;
    const observer = new IntersectionObserver((entries) => {
      setActive(entries.some((entry) => entry.isIntersecting));
    }, { rootMargin: "120px 0px" });
    observer.observe(element);
    return () => observer.disconnect();
  }, [compact]);

  const captureAngles = useCallback(async (api: ViewerApi, camera: Camera, isCurrent: () => boolean) => {
    const views = makeAngles(camera);
    anglesRef.current = views;
    setAngles(views);
    if (!allowSnapshots) {
      setSelectedAngle("front");
      setPreparing(false);
      return;
    }
    setPreparing(true);
    api.setUserInteraction(false);
    const captured: Shot[] = [];
    for (const view of views) {
      if (!isCurrent()) return;
      api.setCameraLookAt(view.position, view.target, 0.35);
      await wait(560);
      if (!isCurrent()) return;
      await new Promise<void>((resolve) => {
        api.getScreenShot(720, 520, "image/jpeg", (error, image) => {
          if (!error && image) captured.push({ ...view, image });
          resolve();
        });
      });
      if (isCurrent()) setShots([...captured]);
    }
    if (!isCurrent()) return;
    api.setCameraLookAt(views[0].position, views[0].target, 0.4);
    api.setUserInteraction(true);
    setSelectedAngle("front");
    setPreparing(false);
  }, [allowSnapshots]);

  useEffect(() => {
    if (active) return;
    setReady(false);
    setPreparing(false);
    setShots([]);
    setAngles([]);
    setFailed(false);
  }, [active]);

  useEffect(() => {
    setReady(false);
    setPreparing(false);
    setFailed(false);
    setShots([]);
    setAngles([]);
    setSelectedAngle("front");
    lastZoomRef.current = 1;
  }, [modelUrl]);

  useEffect(() => {
    if (!active || !uid || !iframeRef.current) return;
    let disposed = false;
    let api: ViewerApi | null = null;
    const iframe = iframeRef.current;
    const initialize = async () => {
      try {
        await loadViewerApi();
        if (disposed || !iframeRef.current || !window.Sketchfab) return;
        const client = new window.Sketchfab("1.12.1", iframe);
        client.init(uid, {
          autostart: 1,
          ui_controls: compact ? 0 : 1,
          ui_infos: 0,
          ui_hint: compact ? 0 : 1,
          ui_annotations: 0,
          success: (viewer) => {
            if (disposed) return;
            api = viewer;
            apiRef.current = viewer;
            viewer.addEventListener("viewerready", () => {
              if (disposed) return;
              setReady(true);
              setFailed(false);
              viewer.setBackground({ color: [0.043, 0.047, 0.078] });
              viewer.getCameraLookAt((error, camera) => {
                if (error || disposed || !camera?.position || !camera?.target) return;
                baseCameraRef.current = camera;
                lastZoomRef.current = 1;
                if (!compact) void captureAngles(viewer, camera, () => !disposed);
              });
            });
          },
          error: () => {
            if (disposed) return;
            setFailed(true);
            iframe.src = modelUrl;
          },
        });
      } catch {
        if (!disposed) {
          setFailed(true);
          iframe.src = modelUrl;
        }
      }
    };
    void initialize();
    return () => {
      disposed = true;
      apiRef.current = null;
      baseCameraRef.current = null;
      anglesRef.current = [];
      iframe.src = "about:blank";
    };
  }, [active, uid, modelUrl, compact, captureAngles, viewerKey]);

  useEffect(() => {
    if (!compact || !active || !ready || !hostRef.current) return;
    let frame = 0;
    const updateZoom = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        const element = hostRef.current;
        const api = apiRef.current;
        const base = baseCameraRef.current;
        if (!element || !api || !base) return;
        const rect = element.getBoundingClientRect();
        const viewport = window.innerHeight || 1;
        const center = rect.top + rect.height / 2;
        const distance = Math.abs(center - viewport * 0.52);
        const reach = viewport * 0.62 + rect.height * 0.5;
        const prominence = Math.max(0, Math.min(1, 1 - distance / reach));
        const factor = 1.12 - prominence * 0.36;
        if (Math.abs(factor - lastZoomRef.current) < 0.055) return;
        lastZoomRef.current = factor;
        programmaticMoveRef.current = true;
        api.setCameraLookAt(scaleCamera(base, factor), base.target, 0.16, () => {
          window.setTimeout(() => { programmaticMoveRef.current = false; }, 220);
        });
      });
    };
    window.addEventListener("scroll", updateZoom, { passive: true });
    window.addEventListener("resize", updateZoom);
    updateZoom();
    return () => {
      window.removeEventListener("scroll", updateZoom);
      window.removeEventListener("resize", updateZoom);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [compact, active, ready]);

  useEffect(() => {
    if (!ready) return;
    const api = apiRef.current;
    if (!api) return;
    const handleStop = () => {
      if (programmaticMoveRef.current) return;
      api.getCameraLookAt((error, camera) => {
        if (!error && camera) {
          baseCameraRef.current = camera;
          lastZoomRef.current = 1;
        }
      });
    };
    api.addEventListener("camerastop", handleStop);
  }, [compact, ready]);

  const chooseAngle = (angle: Angle) => {
    const api = apiRef.current;
    if (!api) return;
    programmaticMoveRef.current = true;
    setSelectedAngle(angle.id);
    api.setCameraLookAt(angle.position, angle.target, 0.55, () => {
      window.setTimeout(() => { programmaticMoveRef.current = false; }, 700);
    });
  };

  const resetViewer = () => setViewerKey((value) => value + 1);

  if (!uid) {
    return <div className={compact ? "card-3d-fallback" : "detail-viewer-unavailable"}>
      {previewUrl ? <Image src={previewUrl} alt={title} width={1024} height={576} unoptimized /> : title}
    </div>;
  }

  return (
    <div ref={hostRef} className={compact ? "sketchfab-card-stage" : "sketchfab-gallery"}>
      {(!active || !ready || failed) && previewUrl && (
        <Image className="sketchfab-preview-fallback" src={previewUrl} alt={title + " 3D model preview"} width={1024} height={576} unoptimized />
      )}
      {(!ready || !active) && !previewUrl && <div className={compact ? "card-3d-placeholder" : "gallery-3d-placeholder"}>{compact ? "3D / LIVE MODEL" : "در حال بارگذاری مدل سه‌بعدی…"}</div>}
      {active && <iframe
        key={viewerKey}
        ref={iframeRef}
        title={title + " 3D product model"}
        allow="autoplay; fullscreen; xr-spatial-tracking"
        allowFullScreen
        loading={compact ? "lazy" : "eager"}
        referrerPolicy="strict-origin-when-cross-origin"
      />}
      {compact ? (
        <div className="card-3d-status">{ready ? "3D · LIVE MODEL" : failed ? "3D PREVIEW" : "3D MODEL LOADING"}</div>
      ) : (
        <>
          <div className="gallery-viewer-status">{preparing ? (isFa ? "در حال آماده‌سازی نماهای محصول…" : "Preparing the product views…") : ready ? (isFa ? "مدل سه‌بعدی آماده است · برای چرخاندن لمس کن" : "3D model ready · drag to rotate") : (isFa ? "در حال بارگذاری مدل سه‌بعدی…" : "Loading 3D model…")}</div>
          {angles.length > 0 && (
            <div className={shots.length > 0 ? "model-angle-gallery" : "model-angle-gallery controls-only"} aria-label="Product views">
              {angles.map((angle) => {
                const shot = shots.find((item) => item.id === angle.id);
                return (
                  <button key={angle.id} type="button" className={selectedAngle === angle.id ? "model-angle-thumb selected" : "model-angle-thumb"} onClick={() => chooseAngle(angle)}>
                    {shot ? <Image src={shot.image} alt={angle.labelFa} width={180} height={130} unoptimized /> : <span className="angle-symbol">{angle.id === "back" ? "↻" : angle.id === "left" ? "←" : angle.id === "right" ? "→" : angle.id === "three-quarter" ? "◩" : "◉"}</span>}
                    <span>{isFa ? angle.labelFa : angle.labelEn}</span>
                  </button>
                );
              })}
            </div>
          )}
          {ready && <button className="gallery-reload-button" type="button" onClick={resetViewer}>{isFa ? "بارگذاری دوباره مدل" : "Reload model"}</button>}
          {failed && <p className="gallery-fallback-note">{isFa ? "اتصال مستقیم نمایشگر در دسترس نبود؛ پیش‌نمایش جایگزین نشان داده می‌شود." : "The interactive viewer could not connect; a fallback preview is shown."}</p>}
        </>
      )}
    </div>
  );
}
