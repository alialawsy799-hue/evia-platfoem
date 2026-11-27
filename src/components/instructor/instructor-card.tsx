import Image from "next/image";
import Link from "next/link";
import { BookOpen, CalendarDays, Check } from "lucide-react";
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
      className="group block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/70"
    >
      <article
        className={cn(
          "relative isolate overflow-hidden rounded-[28px] text-white shadow-[0_18px_40px_rgba(90,40,130,0.28)]",
          "transition duration-300 group-hover:-translate-y-1 group-hover:shadow-[0_22px_48px_rgba(90,40,130,0.36)]",
        )}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-[#a78bdb] via-[#8250A1] to-[#4b2a68]" />
        <Image
          src="/brand/evia-icon.png"
          alt=""
          width={220}
          height={250}
          className="pointer-events-none absolute -left-8 top-16 w-[58%] opacity-[0.18]"
          unoptimized
        />

        <div className="relative z-10 flex items-center justify-between px-4 pt-4">
          <div className="flex items-center gap-1.5">
            <Image
              src="/brand/evia-icon.png"
              alt="EVIA"
              width={28}
              height={32}
              className="h-8 w-auto brightness-0 invert"
              unoptimized
            />
            <span className="text-sm font-extrabold tracking-[0.18em]">EVIA</span>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-semibold backdrop-blur-sm">
            <span className="grid size-3.5 place-items-center rounded-full bg-white text-[#8250A1]">
              <Check className="size-2.5 stroke-[3]" />
            </span>
            {certified}
          </span>
        </div>

        <div className="relative mt-2 h-[280px] sm:h-[300px]">
          {instructor.avatarUrl ? (
            <Image
              src={instructor.avatarUrl}
              alt={instructor.name}
              fill
              className="object-cover object-[center_18%]"
              sizes="(max-width: 640px) 100vw, 33vw"
            />
          ) : (
            <div className="grid h-full place-items-center">
              <InstructorAvatar name={instructor.name} size={120} className="size-[120px] bg-white/15 text-white" />
            </div>
          )}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-[#4b2a68] via-[#4b2a68]/75 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 px-4 pb-3 text-center">
            <h2 className="text-xl font-black drop-shadow-sm sm:text-2xl">{instructor.name}</h2>
            <p className="mt-1 text-sm font-medium text-white/85">{instructor.title}</p>
          </div>
        </div>

        <div className="relative z-10 grid grid-cols-2 gap-2 border-t border-white/15 bg-[#3f2458]/55 px-3 py-3 text-xs">
          <div className="flex items-center justify-center gap-1.5">
            <BookOpen className="size-3.5 opacity-90" />
            <span className="font-semibold">
              {formatNumber(courses.length)} {coursesLabel(courses.length)}
            </span>
          </div>
          <div className="flex items-center justify-center gap-1.5">
            <CalendarDays className="size-3.5 opacity-90" />
            <span className="font-semibold">+{formatNumber(instructor.yearsExperience)} سنوات خبرة</span>
          </div>
        </div>
      </article>
    </Link>
  );
}
