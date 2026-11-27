import { SiteFooter } from "@/components/layout/site-footer";
import { InstructorCard } from "@/components/instructor/instructor-card";
import { getInstructors, getPublishedCourses } from "@/lib/data/store";

export const dynamic = "force-dynamic";

export default async function InstructorsPage() {
  const [instructors, courses] = await Promise.all([
    getInstructors(),
    getPublishedCourses(),
  ]);

  return (
    <div>
      <main className="mx-auto w-[min(1120px,calc(100%-1.5rem))] py-12">
        <p className="text-sm text-primary">فريق التدريس</p>
        <h1 className="mt-2 text-3xl font-black md:text-4xl">المدرسين</h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          تعرّف على خبرات المدرّبين وعدد كورساتهم قبل أن تبدأ رحلتك.
        </p>
        {instructors.length === 0 ? (
          <p className="mt-8 rounded-2xl glass p-8 text-center text-muted-foreground">
            لا يوجد مدرسون حالياً. ستتم إضافتهم قريباً من لوحة التحكم.
          </p>
        ) : (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {instructors.map((instructor) => (
              <InstructorCard
                key={instructor.id}
                instructor={instructor}
                courses={courses.filter((course) => course.instructorId === instructor.id)}
              />
            ))}
          </div>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
