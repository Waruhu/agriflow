import localforage from "localforage";

type LearnProgress = {
  viewedVideoIds?: string[]; // most recent first
  savedVideoIds?: string[];
  savedStoryIds?: string[];
  completedLessonIds?: string[];
};

const store = localforage.createInstance({
  name: "AgriFlow",
  storeName: "learn_progress",
});

const KEY = "progress";

async function read(): Promise<LearnProgress> {
  return (await store.getItem<LearnProgress>(KEY)) ?? {};
}

async function write(next: LearnProgress) {
  await store.setItem(KEY, next);
  return next;
}

function uniq(arr: string[]) {
  return Array.from(new Set(arr));
}

export async function markVideoViewed(videoId: string) {
  const p = await read();
  const next = uniq([videoId, ...(p.viewedVideoIds ?? [])]).slice(0, 12);
  return write({ ...p, viewedVideoIds: next });
}

export async function toggleVideoSaved(videoId: string) {
  const p = await read();
  const set = new Set(p.savedVideoIds ?? []);
  if (set.has(videoId)) set.delete(videoId);
  else set.add(videoId);
  return write({ ...p, savedVideoIds: Array.from(set) });
}

export async function toggleLessonDone(lessonId: string) {
  const p = await read();
  const set = new Set(p.completedLessonIds ?? []);
  if (set.has(lessonId)) set.delete(lessonId);
  else set.add(lessonId);
  return write({ ...p, completedLessonIds: Array.from(set) });
}

export async function toggleStorySaved(storyId: string) {
  const p = await read();
  const set = new Set(p.savedStoryIds ?? []);
  if (set.has(storyId)) set.delete(storyId);
  else set.add(storyId);
  return write({ ...p, savedStoryIds: Array.from(set) });
}

export async function getLearnProgress() {
  return read();
}
