import "server-only";

import { promises as fs } from "fs";
import path from "path";
import { unstable_noStore as noStore } from "next/cache";
import {
  isCatalogBlobConfigured,
  readCatalogBlob,
  writeCatalogBlob,
} from "@/lib/data/catalog-blob";
import { catalogStoreKey, remoteCatalogOrigin } from "@/lib/data/catalog-secret";
import { createSeedState, REMOVED_SEED_INSTRUCTOR_IDS } from "@/lib/data/seed";
import type { CatalogState, Course, Instructor } from "@/lib/types";

type StoreReadOptions = { localOnly?: boolean };
type StoreWriteOptions = { localOnly?: boolean };

const memory = globalThis as typeof globalThis & { __eviaCatalog?: CatalogState };

function isServerless() {
  return Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);
}

function storePath() {
  if (isServerless()) {
    return path.join("/tmp", "evia-catalog-store.json");
  }
  return path.join(process.cwd(), "data", "catalog-store.json");
}

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function mergeLoginAccounts<T extends { email: string; password?: string }>(
  current: T[],
  seeded: T[],
) {
  const accounts = [...current];
  for (const account of seeded) {
    const index = accounts.findIndex(
      (item) => item.email.trim().toLowerCase() === account.email.trim().toLowerCase(),
    );
    if (index === -1) {
      accounts.push(account);
    } else if (account.password) {
      accounts[index] = { ...accounts[index], password: account.password };
    }
  }
  return accounts;
}

function mergeMissingFromSeed(store: CatalogState): CatalogState {
  const seed = createSeedState();
  const removedCourseIds = store.removedCourseIds ?? [];
  const adminRemovedInstructorIds = store.removedInstructorIds ?? [];
  const removedInstructorIds = [
    ...new Set([...adminRemovedInstructorIds, ...REMOVED_SEED_INSTRUCTOR_IDS]),
  ];
  const removedCourses = new Set(removedCourseIds);
  const removedInstructors = new Set(removedInstructorIds);
  const liveCatalog =
    Boolean(store.catalogBootstrapped) || adminRemovedInstructorIds.length > 0;

  const instructors = store.instructors.filter((item) => !removedInstructors.has(item.id));
  for (const instructor of seed.instructors) {
    if (removedInstructors.has(instructor.id)) continue;
    const index = instructors.findIndex((item) => item.id === instructor.id);
    if (index === -1) {
      if (!liveCatalog) instructors.push(instructor);
      continue;
    }
    if (liveCatalog) continue;
    instructors[index] = {
      ...instructors[index],
      avatarUrl: instructor.avatarUrl || instructors[index].avatarUrl,
      name: instructor.name,
      title: instructor.title,
      yearsExperience: instructor.yearsExperience,
    };
  }
  const isLiveCourse = (course: Course) =>
    course.id === "frontend-mastery" ||
    course.title === "تطوير الويب" ||
    course.title === "تطوير واجهات الويب";
  const seedCoursesById = new Map(seed.courses.map((course) => [course.id, course]));
  const courses = store.courses
    .filter((course) => !removedCourses.has(course.id))
    .map((course) => {
      const seedCourse = seedCoursesById.get(course.id);
      const instructorId =
        seedCourse && removedInstructors.has(course.instructorId)
          ? seedCourse.instructorId
          : course.instructorId;
      if (isLiveCourse(course)) {
        return { ...course, instructorId, comingSoon: course.comingSoon ?? false };
      }
      if (typeof course.comingSoon === "boolean") return { ...course, instructorId };
      return { ...course, instructorId, comingSoon: true, price: 0, salePrice: null };
    });
  for (const course of seed.courses) {
    if (!removedCourses.has(course.id) && !courses.some((item) => item.id === course.id)) {
      courses.push(course);
    }
  }
  return {
    ...store,
    instructors,
    courses,
    payouts: (store.payouts ?? []).filter((item) => !removedInstructors.has(item.instructorId)),
    discountCodes: store.discountCodes ?? [],
    instructorAccounts: mergeLoginAccounts(
      (store.instructorAccounts ?? []).filter(
        (item) => !removedInstructors.has(item.instructorId),
      ),
      liveCatalog ? [] : seed.instructorAccounts ?? [],
    ),
    studentAccounts: mergeLoginAccounts(store.studentAccounts ?? [], seed.studentAccounts ?? []),
    authSessions: store.authSessions ?? [],
    monthlyReceipts: (store.monthlyReceipts ?? []).filter(
      (item) => !removedInstructors.has(item.instructorId),
    ),
    removedCourseIds,
    removedInstructorIds,
    catalogBootstrapped: liveCatalog || store.catalogBootstrapped,
  };
}

function cacheGet() {
  return memory.__eviaCatalog ? clone(memory.__eviaCatalog) : null;
}

function cacheSet(state: CatalogState) {
  memory.__eviaCatalog = clone(state);
}

async function persist(state: CatalogState) {
  const snapshot = clone({ ...state, catalogBootstrapped: true });
  cacheSet(snapshot);
  const dest = storePath();
  await fs.mkdir(path.dirname(dest), { recursive: true });
  await fs.writeFile(dest, JSON.stringify(snapshot, null, 2), "utf8");
  try {
    await writeCatalogBlob(snapshot);
  } catch {
    if (isCatalogBlobConfigured() && isServerless()) throw new Error("تعذر حفظ بيانات المنصة");
  }
  return snapshot;
}

async function readStoreFile(filePath: string) {
  const raw = await fs.readFile(filePath, "utf8");
  return clone(mergeMissingFromSeed(JSON.parse(raw) as CatalogState));
}

function seededState() {
  return clone(mergeMissingFromSeed(createSeedState()));
}

async function readRemoteCatalog() {
  const origin = remoteCatalogOrigin();
  if (!origin) return null;
  const response = await fetch(`${origin}/api/internal/catalog`, {
    cache: "no-store",
    headers: { "x-evia-store-key": catalogStoreKey() },
  });
  if (!response.ok) return null;
  return clone(mergeMissingFromSeed((await response.json()) as CatalogState));
}

async function pushRemoteCatalog(state: CatalogState) {
  const origin = remoteCatalogOrigin();
  if (!origin) return;
  await fetch(`${origin}/api/internal/catalog`, {
    method: "PUT",
    cache: "no-store",
    headers: {
      "content-type": "application/json",
      "x-evia-store-key": catalogStoreKey(),
    },
    body: JSON.stringify(state),
  });
}

export async function readStore(options: StoreReadOptions = {}): Promise<CatalogState> {
  noStore();
  try {
    const fromBlob = await readCatalogBlob();
    if (fromBlob) {
      const merged = clone(mergeMissingFromSeed(fromBlob));
      cacheSet(merged);
      return merged;
    }
  } catch {
    /* fall through */
  }

  if (!options.localOnly) {
    try {
      const remote = await readRemoteCatalog();
      if (remote) {
        cacheSet(remote);
        try {
          await writeCatalogBlob(remote);
        } catch {
          /* blob may not be ready yet */
        }
        return remote;
      }
    } catch {
      /* use local catalog */
    }
  }

  const cached = cacheGet();
  if (cached) return clone(mergeMissingFromSeed(cached));

  const candidates = [storePath(), path.join(process.cwd(), "data", "catalog-store.json")];
  for (const candidate of [...new Set(candidates)]) {
    try {
      const loaded = await readStoreFile(candidate);
      cacheSet(loaded);
      return loaded;
    } catch {
      /* try next location */
    }
  }
  const fallback = seededState();
  try {
    await persist(fallback);
  } catch {
    cacheSet(fallback);
  }
  return fallback;
}

export async function writeStore(next: CatalogState, options: StoreWriteOptions = {}) {
  const snapshot = await persist(next);
  if (!options.localOnly) {
    try {
      await pushRemoteCatalog(snapshot);
    } catch {
      /* replica sync is best-effort */
    }
  }
}

export async function getPublishedCourses(): Promise<Course[]> {
  try {
    const store = await readStore();
    return store.courses.filter((course) => course.isPublished);
  } catch {
    return seededState().courses.filter((course) => course.isPublished);
  }
}

export async function getCourseById(id: string): Promise<Course | undefined> {
  const store = await readStore();
  return store.courses.find((course) => course.id === id || course.slug === id);
}

export async function getInstructor(id: string): Promise<Instructor | undefined> {
  const store = await readStore();
  return store.instructors.find((item) => item.id === id);
}

export async function getInstructors(): Promise<Instructor[]> {
  try {
    const store = await readStore();
    return store.instructors;
  } catch {
    return seededState().instructors;
  }
}

export async function isEnrolled(userId: string, courseId: string) {
  const store = await readStore();
  return store.enrollments.some(
    (item) => item.userId === userId && item.courseId === courseId,
  );
}
