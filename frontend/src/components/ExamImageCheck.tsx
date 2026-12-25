import React, { useEffect, useMemo, useState } from "react";
import { getQuestionImageUrls } from "./QuestionImage";

function loadImage(src: string, signal: AbortSignal): Promise<HTMLImageElement | null> {
  return new Promise(resolve => {
    const image = new Image();
    let settled = false;
    const finish = (ok: boolean) => {
      if (settled) return;
      settled = true;
      clearTimeout(timeout);
      signal.removeEventListener("abort", cancel);
      image.onload = image.onerror = null;
      if (!ok) image.removeAttribute("src");
      resolve(ok ? image : null);
    };
    const cancel = () => finish(false);
    const timeout = setTimeout(cancel, 15000);
    signal.addEventListener("abort", cancel, { once: true });
    image.onerror = cancel;
    image.onload = async () => {
      try {
        await image.decode?.();
        finish(image.naturalWidth > 0);
      } catch {
        cancel();
      }
    };
    image.src = src;
  });
}

export async function preloadExamImages(
  urls: string[], examName: string, year: number | null, signal: AbortSignal,
  onProgress: (loaded: number) => void
) {
  const images = new Map<string, HTMLImageElement>();
  await Promise.all(urls.map(async url => {
    for (const src of getQuestionImageUrls(url, examName, year)) {
      if (signal.aborted) return;
      const image = await loadImage(src, signal);
      if (image && !signal.aborted) {
        images.set(url, image);
        onProgress(images.size);
        return;
      }
    }
  }));
  return images;
}

export function useExamImages<T extends { imageUrl?: string | null }>(
  questions: T[], examName: string, year: number | null, enabled: boolean,
  optionImages?: (question: T) => string[]
) {
  const [attempt, setAttempt] = useState(0);
  const batch = useMemo(() => {
    const urls = new Set<string>();
    if (enabled) {
      for (const q of questions) {
        if (q.imageUrl) urls.add(q.imageUrl);
        optionImages?.(q).forEach(url => urls.add(url));
      }
    }
    return { urls: [...urls], examName, year, attempt };
  }, [questions, examName, year, enabled, optionImages, attempt]);
  const [result, setResult] = useState<{
    batch: typeof batch;
    loaded: number;
    images?: Map<string, HTMLImageElement>;
    failed?: boolean;
  }>();

  useEffect(() => {
    if (!enabled || !questions.length) return;
    const controller = new AbortController();
    const { signal } = controller;
    preloadExamImages(batch.urls, batch.examName, batch.year, signal,
      loaded => setResult({ batch, loaded })
    ).then(images => {
      if (!signal.aborted) {
        setResult({ batch, loaded: images.size, images, failed: images.size !== batch.urls.length });
      }
    }).catch(() => {
      if (!signal.aborted) setResult({ batch, loaded: 0, failed: true });
    });
    return () => controller.abort();
  }, [batch, enabled, questions.length]);

  // Only the current paper may unlock Start. Keep its decoded images alive during the test.
  const current = result?.batch === batch ? result : undefined;
  return {
    ready: !!current?.images && !current.failed,
    failed: !!current?.failed,
    loaded: current?.loaded ?? 0,
    total: batch.urls.length,
    retry: () => setAttempt(n => n + 1),
    source: (url: string) => current?.images?.get(url)?.src ?? url,
  };
}

export function ExamImageCheck({ assets, dark = false }: {
  assets: ReturnType<typeof useExamImages>;
  dark?: boolean;
}) {
  const { ready, failed, loaded, total, retry } = assets;
  return (
    <div className={`flex items-center justify-between gap-3 rounded-2xl border p-4 text-sm ${dark
      ? "border-slate-800 bg-slate-950 text-white" : "border-slate-200 bg-slate-50 text-slate-900"}`}>
      <div role="status">
        <p className="font-bold">Paper diagrams</p>
        <p className="mt-1 text-xs">
          {failed ? `${loaded} of ${total} loaded. Retry to load all images before starting.`
            : ready && !total ? "No images required."
            : `${loaded} of ${total} images loaded`}
        </p>
      </div>
      {failed ? (
        <button type="button" onClick={retry} className="shrink-0 rounded-lg bg-indigo-600 px-3 py-2 font-semibold text-white">
          Retry images
        </button>
      ) : ready ? (
        <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">Ready</span>
      ) : <span className="animate-pulse text-xs">Loading…</span>}
    </div>
  );
}
