import Image from "next/image";
import Link from "next/link";
import { CalendarDays, Check, Layers } from "lucide-react";
import { EviaLogo } from "@/components/brand/evia-logo";
import { InstructorAvatar } from "@/components/instructor/instructor-avatar";
import type { Course, Instructor } from "@/lib/types";
import { cn, formatNumber } from "@/lib/utils";

const CARD_THEME = "/brand/instructor-card-theme.jpg";

const CARD_ART: Record<string, string> = {
  "ins-ali-awsi": "/uploads/instructors/cards/ali-alawsi.png",
  "ins-ibaa": "/uploads/instructors/cards/ibaa-mohammed.png",
  "ins-ahmed-karim": "/uploads/instructors/cards/ahmed-karim.jpg",
};

function certifiedLabel(instructor: Instructor) {
  const text = `${instructor.name} ${instructor.title ?? ""}`;
  return /ة\s*$|مدرّبة|مدربة|أستاذة/.test(text) ? "مدربة معتمدة" : "مدرب معتمد";
}

function coursesLabel(count: number) {
  if (count === 1) return "دورة تدريبية";
  if (count === 2) return "دورتان تدريبيتان";
  return "دورات تدريبية";
}

export function InstructorCard({
  instructor,
  courses,
}: {
  instructor: Instructor;
  courses: Course[];
}) {
  const href = courses[0] ? `/courses/${courses[0].id}` : "/courses";
  const certified = certifiedLabel(instructor);
  const art = CARD_ART[instructor.id];

  return (
    <Link
      href={href}
      aria-label={`${instructor.name} · ${instructor.title ?? ""}`}
      className="group block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/70"
    >
      <article
        className={cn(
          "relative isolate flex aspect-[3/4] flex-col overflow-hidden rounded-[28px]",
          "shadow-[0_18px_40px_rgba(130,80,161,0.16)]",
          "transition duration-300 group-hover:-translate-y-1 group-hover:shadow-[0_22px_48px_rgba(130,80,161,0.24)]",
        )}
      >
        <Image
          src={art || CARD_THEME}
          alt=""
          fill
          className="object-cover object-[center_12%]"
          sizes="(max-width: 640px) 100vw, 33vw"
          priority={Boolean(art)}
        />

        {!art && instructor.avatarUrl ? (
          <Image
            src={instructor.avatarUrl}
            alt=""
            fill
            unoptimized={instructor.avatarUrl.startsWith("http")}
            className="object-contain object-[center_18%]"
            sizes="(max-width: 640px) 100vw, 33vw"
            style={{
              maskImage: "linear-gradient(to bottom, transparent 0%, black 8%, black 62%, transparent 92%)",
              WebkitMaskImage:
                "linear-gradient(to bottom, transparent 0%, black 8%, black 62%, transparent 92%)",
            }}
          />
        ) : null}

        {!art && !instructor.avatarUrl ? (
          <div className="absolute inset-0 grid place-items-center pt-6">
            <InstructorAvatar
              name={instructor.name}
              size={120}
              className="size-[120px] bg-white text-primary"
            />
          </div>
        ) : null}

        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[5] h-[48%] bg-gradient-to-t from-white from-[18%] via-white/95 via-[52%] to-transparent" />

        <div dir="ltr" className="relative z-10 flex items-center justify-between px-6 pt-6">
          <EviaLogo size="sm" className="p-0" />
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#6e3f8f] px-2.5 py-1 text-[12px] font-semibold text-white shadow-[0_6px_16px_rgba(110,63,143,0.28)]">
            <span>{certified}</span>
            <span className="grid size-4 place-items-center rounded-full bg-white text-[#6e3f8f]">
              <Check className="size-2.5 stroke-[3]" />
            </span>
          </span>
        </div>

        <div className="relative z-10 mt-auto px-5 pb-5 text-center">
          <h2 className="text-[1.55rem] font-black leading-snug tracking-tight text-[#1f0d33] sm:text-[1.7rem]">
            {instructor.name}
          </h2>
          <p className="mt-1 text-[14px] font-bold text-[#6a3d8f]">{instructor.title}</p>
          <div className="mt-4 flex items-center rounded-full border border-[#d2bff0] bg-white px-2 py-2 text-[#5a2f7c] shadow-[0_4px_14px_rgba(130,80,161,0.08)]">
            <div className="flex flex-1 items-center justify-center gap-1.5 text-[12px] font-semibold">
              <Layers className="size-4 shrink-0" />
              <span>
                {formatNumber(courses.length)} {coursesLabel(courses.length)}
              </span>
            </div>
            <div className="h-5 w-px bg-[#b79de4]" />
            <div className="flex flex-1 items-center justify-center gap-1.5 text-[12px] font-semibold">
              <CalendarDays className="size-4 shrink-0" />
              <span>+{formatNumber(instructor.yearsExperience)} سنوات خبرة</span>
            </div>
          </div>
        </div>
      </article>
    </Link>
  );
}
