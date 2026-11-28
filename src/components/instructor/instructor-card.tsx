import Image from "next/image";
import Link from "next/link";
import { CalendarDays, Check, Layers } from "lucide-react";
import { EviaLogo } from "@/components/brand/evia-logo";
import { InstructorAvatar } from "@/components/instructor/instructor-avatar";
import type { Course, Instructor } from "@/lib/types";
import { cn, formatNumber } from "@/lib/utils";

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

  return (
    <Link
      href={href}
      aria-label={`${instructor.name} · ${instructor.title ?? ""}`}
      className="group block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/70"
    >
      <article
        className={cn(
          "relative isolate flex aspect-[3/4] flex-col overflow-hidden rounded-[32px]",
          "border border-[#d4c4f0] bg-[#f3ebff]",
          "shadow-[0_18px_40px_rgba(130,80,161,0.14)]",
          "transition duration-300 group-hover:-translate-y-1 group-hover:shadow-[0_22px_48px_rgba(130,80,161,0.22)]",
        )}
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-40"
          style={{
            backgroundImage:
              "linear-gradient(rgba(156,126,222,0.2) 1px, transparent 1px), linear-gradient(90deg, rgba(156,126,222,0.2) 1px, transparent 1px)",
            backgroundSize: "32px 32px",
            maskImage: "linear-gradient(120deg, black 0%, black 28%, transparent 58%)",
          }}
        />
        <Image
          src="/brand/evia-icon.png"
          alt=""
          width={280}
          height={320}
          className="pointer-events-none absolute -right-10 top-[16%] w-[80%] opacity-[0.13]"
          unoptimized
        />

        <div dir="ltr" className="relative z-10 flex items-center justify-between px-5 pt-5">
          <EviaLogo size="sm" className="p-0" />
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#6e3f8f] px-2.5 py-1 text-[12px] font-semibold text-white shadow-[0_6px_16px_rgba(110,63,143,0.28)]">
            <span>{certified}</span>
            <span className="grid size-4 place-items-center rounded-full bg-white text-[#6e3f8f]">
              <Check className="size-2.5 stroke-[3]" />
            </span>
          </span>
        </div>

        <div className="relative z-10 min-h-0 flex-1">
          {instructor.avatarUrl ? (
            <Image
              src={instructor.avatarUrl}
              alt={instructor.name}
              fill
              className="object-cover object-[center_12%]"
              sizes="(max-width: 640px) 100vw, 33vw"
              style={{
                maskImage: "linear-gradient(to bottom, black 0%, black 78%, transparent 100%)",
                WebkitMaskImage: "linear-gradient(to bottom, black 0%, black 78%, transparent 100%)",
              }}
            />
          ) : (
            <div className="grid h-full place-items-center">
              <InstructorAvatar
                name={instructor.name}
                size={120}
                className="size-[120px] bg-white text-primary"
              />
            </div>
          )}
        </div>

        <div className="relative z-10 px-5 pb-4 text-center">
          <h2 className="text-[1.65rem] font-black leading-tight text-[#3b1a57] sm:text-[1.8rem]">
            {instructor.name}
          </h2>
          <p className="mt-1 text-[15px] font-semibold text-[#7a4ea3]">{instructor.title}</p>
          <div className="mt-4 flex items-center rounded-full border border-[#d2bff0] bg-white/90 px-2 py-2 text-[#6b3f90] shadow-[0_4px_14px_rgba(130,80,161,0.08)]">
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
