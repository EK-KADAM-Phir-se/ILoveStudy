"use client";

import { useEffect, useState } from "react";
import { API_BASE_URL, cachedCatalog, fetchExamsCached, type PublicExam } from "./apiConfig";
import snapshot from "./examCatalog.json";

// Shift IDs belong to a specific database. Never seed other environments with production IDs.
const initial = API_BASE_URL === "https://ilovestudy-1.onrender.com" ? snapshot : undefined;

export function useExamShifts(name: string) {
  const [catalog, setCatalog] = useState<PublicExam[] | undefined>(initial);
  useEffect(() => {
    let active = true;
    const cached = cachedCatalog();
    if (cached) setCatalog(cached.data);
    fetchExamsCached().then(data => {
      if (active) setCatalog(data);
    }).catch(error => {
      console.warn("Could not refresh exam list", error);
      if (active) setCatalog(previous => previous ?? []);
    });
    return () => { active = false; };
  }, []);

  return {
    dbShifts: catalog?.find(exam => exam.name === name)?.shifts ?? [],
    loading: !catalog,
  };
}
