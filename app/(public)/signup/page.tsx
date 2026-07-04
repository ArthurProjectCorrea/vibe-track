"use client";

import { SignupForm } from "@/app/(public)/signup/_components/signup-form";
import { GalleryVerticalEndIcon } from "lucide-react";
import Link from "next/link";

export default function SignupPage() {
  return (
    <div className="grid min-h-svh lg:grid-cols-2">
      <div className="flex flex-col gap-4 p-6 md:p-10">
        <div className="flex justify-center gap-2 md:justify-start">
          <Link href="/" className="flex items-center gap-2 font-medium">
            <div className="flex size-6 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <GalleryVerticalEndIcon className="size-4" />
            </div>
            Acme Inc.
          </Link>
        </div>
        <div className="flex flex-1 items-center justify-center">
          <div className="w-full max-w-xs">
            <SignupForm />
          </div>
        </div>
      </div>
      <div className="relative hidden bg-muted lg:flex items-center justify-center overflow-hidden">
        <div className="relative w-full h-full flex items-center justify-center opacity-80 mix-blend-multiply dark:mix-blend-screen">
          <div className="absolute w-[400px] h-[400px] bg-chart-1 rounded-full blur-[100px] opacity-60 animate-[pulse_6s_ease-in-out_infinite] -left-10 -top-10" />
          <div className="absolute w-[350px] h-[350px] bg-chart-2 rounded-full blur-[100px] opacity-50 animate-[pulse_5s_ease-in-out_infinite] right-0 top-1/4" />
          <div className="absolute w-[450px] h-[450px] bg-chart-3 rounded-full blur-[120px] opacity-50 animate-[pulse_8s_ease-in-out_infinite] -bottom-20 left-1/4" />
          <div className="absolute w-[300px] h-[300px] bg-chart-4 rounded-full blur-[90px] opacity-60 animate-[pulse_4s_ease-in-out_infinite] top-10 left-1/3" />
          <div className="absolute w-[350px] h-[350px] bg-chart-5 rounded-full blur-[100px] opacity-70 animate-[pulse_7s_ease-in-out_infinite] bottom-10 right-10" />
        </div>
      </div>
    </div>
  );
}
