"use client";

import { useActionState, useEffect, useRef } from "react";
import { signUpAction } from "@/app/actions/auth";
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

type AuthState = {
  error?: string;
  success?: boolean;
  fieldErrors?: {
    email?: string[];
    password?: string[];
    confirmPassword?: string[];
  };
} | null;

export function SignupForm({
  className,
  ...props
}: React.ComponentProps<"form">) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState(signUpAction, null);
  const loadingToastId = useRef<string | number | null>(null);

  useEffect(() => {
    if (pending) {
      loadingToastId.current = toast.loading("Creating your account...");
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
    const error = (state as AuthState)?.error;
    const success = (state as AuthState)?.success;
    if (error) {
      toast.error(error);
    } else if (success) {
      toast.success("Account created successfully! You can now log in.");
      router.push("/login");
    }
  }, [state, router]);

  const emailError = (state as AuthState)?.fieldErrors?.email?.[0];
  const passwordError = (state as AuthState)?.fieldErrors?.password?.[0];
  const confirmPasswordError = (state as AuthState)?.fieldErrors
    ?.confirmPassword?.[0];

  return (
    <form
      action={formAction}
      className={cn("flex flex-col gap-6", className)}
      {...props}
    >
      <FieldGroup>
        <div className="flex flex-col items-center gap-1 text-center">
          <h1 className="text-2xl font-bold">Create an account</h1>
          <p className="text-sm text-balance text-muted-foreground">
            Enter your details below to create your account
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
          <FieldLabel htmlFor="password">Password</FieldLabel>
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
        <Field data-invalid={confirmPasswordError ? "" : undefined}>
          <FieldLabel htmlFor="confirmPassword">Confirm Password</FieldLabel>
          <InputPassword
            id="confirmPassword"
            name="confirmPassword"
            placeholder="••••••••"
            aria-invalid={!!confirmPasswordError}
            className="bg-background"
          />
          {confirmPasswordError && (
            <FieldDescription className="text-destructive">
              {confirmPasswordError}
            </FieldDescription>
          )}
        </Field>
        <Field>
          <Button type="submit" disabled={pending}>
            {pending ? (
              <>
                <Spinner data-icon="inline-start" />
                Signing up...
              </>
            ) : (
              "Sign Up"
            )}
          </Button>
        </Field>
        <FieldSeparator>Or continue with</FieldSeparator>
        <Field>
          <GithubLoginButton />
          <FieldDescription className="text-center">
            Already have an account?{" "}
            <Link
              href="/login"
              className="underline underline-offset-4 hover:text-primary"
            >
              Login
            </Link>
          </FieldDescription>
        </Field>
      </FieldGroup>
    </form>
  );
}
