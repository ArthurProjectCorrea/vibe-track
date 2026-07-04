"use client";

import { useActionState, useEffect, useRef } from "react";
import { loginAction } from "@/app/actions/auth";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldSeparator,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { InputPassword } from "@/components/shared/input-password";
import { GithubLoginButton } from "@/components/shared/github-login-button";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "sonner";

export function LoginForm({
  className,
  ...props
}: React.ComponentProps<"form">) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState(loginAction, null);
  const loadingToastId = useRef<string | number | null>(null);

  const stateObj = state as {
    error?: string;
    success?: boolean;
    fieldErrors?: { email?: string[]; password?: string[] };
  } | null;

  useEffect(() => {
    if (pending) {
      loadingToastId.current = toast.loading("Verifying your credentials...");
    } else {
      if (loadingToastId.current) {
        toast.dismiss(loadingToastId.current);
        loadingToastId.current = null;
      }
    }

    // Cleanup if component unmounts while toast is showing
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
      toast.success("Login successful!");
      router.push("/dashboard");
    }
  }, [state, router]);

  const emailError = stateObj?.fieldErrors?.email?.[0];
  const passwordError = stateObj?.fieldErrors?.password?.[0];

  return (
    <form
      action={formAction}
      className={cn("flex flex-col gap-6", className)}
      {...props}
    >
      <FieldGroup>
        <div className="flex flex-col items-center gap-1 text-center">
          <h1 className="text-2xl font-bold">Login to your account</h1>
          <p className="text-sm text-balance text-muted-foreground">
            Enter your email below to login to your account
          </p>
        </div>
        <Field data-invalid={emailError ? "" : undefined}>
          <FieldLabel htmlFor="email">Email</FieldLabel>
          <Input
            id="email"
            name="email"
            type="email"
            placeholder="m@example.com"
            aria-invalid={!!emailError}
            className="bg-background"
          />
          {emailError && (
            <FieldDescription className="text-destructive">
              {emailError}
            </FieldDescription>
          )}
        </Field>
        <Field data-invalid={passwordError ? "" : undefined}>
          <div className="flex items-center">
            <FieldLabel htmlFor="password">Password</FieldLabel>
            <Link
              href="/forgot-password"
              className="ml-auto text-sm underline-offset-4 hover:underline"
            >
              Forgot your password?
            </Link>
          </div>
          <InputPassword
            id="password"
            name="password"
            placeholder="••••••••"
            aria-invalid={!!passwordError}
            className="bg-background"
          />
          {passwordError && (
            <FieldDescription className="text-destructive">
              {passwordError}
            </FieldDescription>
          )}
        </Field>
        <Field>
          <Button type="submit" disabled={pending}>
            {pending ? (
              <>
                <Spinner data-icon="inline-start" />
                Logging in...
              </>
            ) : (
              "Login"
            )}
          </Button>
        </Field>
        <FieldSeparator>Or continue with</FieldSeparator>
        <Field>
          <GithubLoginButton />
          <FieldDescription className="text-center">
            Don&apos;t have an account?{" "}
            <Link
              href="/signup"
              className="underline underline-offset-4 hover:text-primary"
            >
              Sign up
            </Link>
          </FieldDescription>
        </Field>
      </FieldGroup>
    </form>
  );
}
