"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil } from "lucide-react";
import { ImageFileField } from "@/components/admin/image-file-field";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input, Label, Textarea } from "@/components/ui/input";
import { updateInstructor } from "@/lib/data/actions";
import type { Instructor } from "@/lib/types";

export function EditInstructorDialog({ instructor }: { instructor: Instructor }) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [uploadKey, setUploadKey] = useState(0);
  const fieldId = (name: string) => `${instructor.id}-${name}`;

  async function onSubmit(formData: FormData) {
    setBusy(true);
    setError("");
    try {
      await updateInstructor(formData);
      setOpen(false);
      setUploadKey((key) => key + 1);
      router.refresh();
    } catch (caught) {
      const message = caught instanceof Error ? caught.message : "";
      setError(
        !message || /digest|Server Components/i.test(message)
          ? "تعذر حفظ التعديلات أو رفع الصورة. أعد المحاولة."
          : message,
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) {
          setError("");
          formRef.current?.reset();
          setUploadKey((key) => key + 1);
        }
      }}
    >
      <DialogTrigger asChild>
        <Button variant="outline" className="w-full">
          <Pencil className="size-4" />
          تعديل المدرس
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>تعديل المدرس</DialogTitle>
          <DialogDescription>حدّث بيانات المدرّس أو صورته. التغيير يظهر في المنصة فوراً.</DialogDescription>
        </DialogHeader>
        <form ref={formRef} action={onSubmit} className="grid gap-4">
          <input type="hidden" name="instructorId" value={instructor.id} />
          <Field
            id={fieldId("name")}
            label="الاسم"
            name="name"
            required
            defaultValue={instructor.name}
          />
          <Field
            id={fieldId("title")}
            label="المسمى الوظيفي"
            name="title"
            defaultValue={instructor.title ?? ""}
          />
          <Field
            id={fieldId("yearsExperience")}
            label="سنوات الخبرة"
            name="yearsExperience"
            type="number"
            defaultValue={String(instructor.yearsExperience)}
          />
          <Field
            id={fieldId("specialties")}
            label="التخصصات"
            name="specialties"
            defaultValue={instructor.specialties.join("، ")}
          />
          <ImageFileField
            key={uploadKey}
            id={fieldId("avatar")}
            name="avatar"
            label="صورة المدرّس"
            hint="اترك الحقل فارغاً للإبقاء على الصورة الحالية"
            currentSrc={instructor.avatarUrl || undefined}
          />
          <div className="grid gap-2">
            <Label htmlFor={fieldId("bio")}>نبذة</Label>
            <Textarea id={fieldId("bio")} name="bio" defaultValue={instructor.bio} />
          </div>
          {error ? <p className="text-sm text-rose-600">{error}</p> : null}
          <Button type="submit" disabled={busy}>
            {busy ? "جارٍ الحفظ..." : "حفظ التعديلات"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function Field({
  id,
  label,
  name,
  type = "text",
  required,
  placeholder,
  defaultValue,
}: {
  id: string;
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  placeholder?: string;
  defaultValue?: string;
}) {
  return (
    <div className="grid gap-2">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        name={name}
        type={type}
        required={required}
        placeholder={placeholder}
        defaultValue={defaultValue}
      />
    </div>
  );
}
