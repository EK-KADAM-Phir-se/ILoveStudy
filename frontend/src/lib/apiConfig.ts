export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, '') || 'http://localhost:5000';

type ExamShift = { id: string; name: string; date: string; questionsCount?: number };
export type PublicExam = { name: string; shifts: ExamShift[] };
type CacheEntry = { data: PublicExam[]; timestamp: number };

const cacheKey = `ilovestudy:public-exams:v1:${API_BASE_URL}`;
const freshFor = 5 * 60 * 1000;
let cache: CacheEntry | undefined;
let pending: Promise<PublicExam[]> | undefined;

// Keep only the fields shown on public dashboards. Never persist custom tests or questions.
function publicExams(data: PublicExam[]): PublicExam[] {
  return data.filter(e => ["JEE Main", "GATE", "NEET", "SSC CGL", "SSC Stenographer"].includes(e.name))
    .map(({ name, shifts }) => ({
      name, shifts: shifts.map(({ id, name, date, questionsCount }) => ({ id, name, date, questionsCount })),
    }));
}

export function cachedCatalog() {
  if (!cache && typeof window !== "undefined") {
    try {
      const stored = JSON.parse(localStorage.getItem(cacheKey) || "null");
      if (stored && Date.now() - stored.timestamp < 24 * 60 * 60 * 1000) {
        cache = { data: publicExams(stored.data), timestamp: stored.timestamp };
      }
    } catch { /* Browser storage is optional. */ }
  }
  return cache;
}

async function refreshCatalog() {
  const res = await fetch(`${API_BASE_URL}/api/exams`);
  if (!res.ok) throw new Error(`Exam list unavailable (${res.status})`);
  const data = publicExams(await res.json());
  if (!data.length) throw new Error("Empty exam list");
  cache = { data, timestamp: Date.now() };
  try {
    localStorage.setItem(cacheKey, JSON.stringify(cache));
  } catch { /* Keep the in-memory copy. */ }
  return data;
}

export function fetchExamsCached(): Promise<PublicExam[]> {
  const stored = cachedCatalog();
  if (stored && Date.now() - stored.timestamp < freshFor) return Promise.resolve(stored.data);
  // Share one request across landing page, dashboard and exam navigation.
  pending ??= refreshCatalog().finally(() => { pending = undefined; });
  return pending;
}
