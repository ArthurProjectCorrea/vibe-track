"use client";

import { useActionState, useEffect, useRef } from "react";
import { logoutAction } from "@/app/actions/auth";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { LogOutIcon } from "lucide-react";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "sonner";

export function LogoutButton() {
  const router = useRouter();
  const [state, formAction, pending] = useActionState(logoutAction, null);
  const loadingToastId = useRef<string | number | null>(null);

  useEffect(() => {
    if (pending) {
      loadingToastId.current = toast.loading("Logging out...");
    } else {
      if (loadingToastId.current) {
        toast.dismiss(loadingToastId.current);
        loadingToastId.current = null;
      }
    }

    return () => {
      if (loadingToastId.current) {
        toast.dismiss(loadingToastId.current);
      }
    };
  }, [pending]);

  useEffect(() => {
    const error = (state as { error?: string })?.error;
    const success = (state as { success?: boolean })?.success;
    if (error) {
      toast.error(error);
    } else if (success) {
      toast.success("Logged out successfully!");
      router.push("/login");
    }
  }, [state, router]);

  return (
    <form action={formAction}>
      <Button variant="outline" size="sm" type="submit" disabled={pending}>
        {pending ? (
          <>
            <Spinner data-icon="inline-start" />
            Logging out...
          </>
        ) : (
          <>
            <LogOutIcon className="mr-2 size-4" />
            Logout
          </>
        )}
      </Button>
    </form>
  );
}
