"use client";

import { supabase } from "../lib/supabase";
import React, { useState } from "react";

interface QuestionImageProps {
  imageUrl?: string | null;
  examName?: string;
  year?: number | string | null;
  alt?: string;
  className?: string;
}

// The SDK encodes its path argument, so append individually encoded segments
// to the public bucket URL to handle both raw filenames and stored URL paths.
const bucketUrl = supabase.storage.from("QuestionBank").getPublicUrl("").data.publicUrl;

function encodePath(path: string): string {
  return path.split("/").map(segment => {
    try {
      return encodeURIComponent(decodeURIComponent(segment));
    } catch {
      return encodeURIComponent(segment);
    }
  }).join("/");
}

export function getQuestionImageUrls(
  imageUrl: string,
  examName: string = "Jee Mains",
  year?: number | string | null
): string[] {
  if (!imageUrl) return [];
  if (/^(data|blob):/i.test(imageUrl)) return [imageUrl];

  const legacy = imageUrl.match(/^(?:https?:)?\/\/(?:www\.)?ilovestudy\.in\/uploads\/QuestionBank\/(.+)$/i);
  if (legacy) return [bucketUrl + encodePath(legacy[1].split(/[?#]/)[0])];

  if (/^(?:https?:)?\/\//i.test(imageUrl)) {
    // Preserve signed URLs, external images, and existing public URLs.
    return [imageUrl.replace(/ /g, "%20")];
  }

  const path = imageUrl.replace(/^\/+/, "");
  if (/^(ssc|ssc steno|papers)\//i.test(path)) return [`/${path}`];

  const key = path.replace(/^(?:uploads\/|storage\/v1\/object\/public\/)?QuestionBank\//i, "");
  if (key !== path) return [bucketUrl + encodePath(key)];
  const filename = key.slice(key.lastIndexOf("/") + 1);
  const exam = examName?.toLowerCase() || "";
  let folder = "Jee Mains";
  if (/^neetimages\//i.test(key) || exam.includes("neet") || /neet/i.test(filename)) folder = "NEET";
  else if (/^ssc-cgl\/images\//i.test(key)) folder = "SSC CGL";
  else if (exam.includes("advance")) folder = "Jee Advance";
  else if (exam.includes("steno") || /sscstenographer/i.test(filename)) folder = "SSC Stenographer";
  else if (exam.includes("chsl")) folder = "SSC CHSL";
  else if (exam.includes("cgl") || /ssc/i.test(filename)) folder = "SSC CGL";
  else if (exam.includes("gate") || /gate/i.test(filename)) folder = "Gate";

  // Older paper records use web directories instead of Storage object keys.
  const folderYear = year || (folder === "SSC CGL" ? "2024" : "2025");
  const inferred = folder === "NEET" ? `NEET/${filename}` : `${folder}/${folderYear}/${filename}`;
  const useInferred = !key.includes("/") || /^(neetimages|ssc-cgl\/images)\//i.test(key);
  const keys = useInferred ? [inferred, key, filename] : [key, inferred, filename];
  // Legacy GATE records omit both the year and paper directories.
  if (key === filename || /^gate\/[^/]+$/i.test(key)) {
    const cs = filename.match(/^q\d+_(cs\d+)_(\d{4})_gate\.svg$/i);
    const me = filename.match(/^gate_(\d{4})_me_q\d+\.svg$/i);
    if (cs) keys.unshift(`Gate/${cs[2]}/${cs[1].toUpperCase()}/${filename}`);
    if (me) keys.unshift(`Gate/${me[1]}/ME/${filename}`);
  }
  // Custom tests can reuse a bare diagram filename from an earlier paper.
  if (exam === "custom tests" && key === filename && folder === "Jee Mains") {
    keys.push(`Jee Mains/2025/${filename}`);
  }
  const urls = keys.map(candidate => bucketUrl + encodePath(candidate));
  return [...new Set(urls), `/${path}`];
}

/**
 * Backward compatibility export
 */
export function getQuestionSupabaseUrl(
  imageUrl: string,
  examName: string = "Jee Mains",
  year?: number | string | null
): { supabaseUrl: string; localFallbackUrl: string } {
  const candidates = getQuestionImageUrls(imageUrl, examName, year);
  const supabaseUrl = candidates[0] || "";
  const localFallbackUrl = candidates[candidates.length - 1] || "";
  return { supabaseUrl, localFallbackUrl };
}

export const QuestionImage: React.FC<QuestionImageProps> = ({
  imageUrl,
  examName = "Jee Mains",
  year,
  alt = "Question Diagram",
  className = "max-h-72 object-contain",
}) => {
  if (!imageUrl) return null;
  const candidates = getQuestionImageUrls(imageUrl, examName, year);
  return <Diagram key={candidates[0]} candidates={candidates} alt={alt} className={className} />;
};

function Diagram({ candidates, alt, className }: { candidates: string[]; alt: string; className: string }) {
  const [candidateIndex, setCandidateIndex] = useState(0);
  const currentSrc = candidates[candidateIndex] || candidates[0];

  const handleError = () => {
    if (candidateIndex < candidates.length - 1) {
      console.warn(
        `[QuestionImage] Failed to load image from (${currentSrc}). Trying next candidate (${candidates[candidateIndex + 1]}).`
      );
      setCandidateIndex((prev) => prev + 1);
    }
  };

  return (
    <img
      src={currentSrc}
      alt={alt}
      className={className}
      onError={handleError}
    />
  );
}

export async function preloadExamImages(
  questions: Array<{ imageUrl?: string | null }>,
  examName: string = "Jee Mains",
  year?: number | string | null,
  onProgress?: (loaded: number, total: number) => void
): Promise<{ loaded: number; total: number }> {
  const imagesToLoad = questions.filter((q) => Boolean(q.imageUrl));
  const total = imagesToLoad.length;
  if (total === 0) {
    if (onProgress) onProgress(0, 0);
    return { loaded: 0, total: 0 };
  }

  let loadedCount = 0;

  const loadPromises = imagesToLoad.map((q) => {
    return new Promise<void>((resolve) => {
      const url = q.imageUrl!;
      if (url.startsWith("data:")) {
        loadedCount++;
        if (onProgress) onProgress(loadedCount, total);
        resolve();
        return;
      }

      const candidates = getQuestionImageUrls(url, examName, year);
      const img = new Image();

      const handleComplete = () => {
        loadedCount++;
        if (onProgress) onProgress(loadedCount, total);
        resolve();
      };

      let index = 0;
      img.onload = handleComplete;
      img.onerror = () => {
        if (++index < candidates.length) img.src = candidates[index];
        else handleComplete();
      };

      img.src = candidates[0] || url;
    });
  });

  await Promise.all(loadPromises);
  return { loaded: loadedCount, total };
}
