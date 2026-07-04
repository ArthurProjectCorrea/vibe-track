"use client";

import { useActionState, useEffect, useRef } from "react";
import { loginAction } from "@/app/actions/auth";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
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
      loadingToastId.current = toast.loading("Verificando suas credenciais...");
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
      toast.success("Login realizado com sucesso!");
      router.push("/dashboard");
    }
  }, [state, router]);

  const emailError = stateObj?.fieldErrors?.email?.[0];
  const passwordError = stateObj?.fieldErrors?.password?.[0];

  const handleGithubLogin = async () => {
    const supabase = createClient();
    const origin = window.location.origin;

    toast.loading("Redirecionando para o GitHub...", { id: "github-login" });

    const { error } = await supabase.auth.signInWithOAuth({
      provider: "github",
      options: {
        redirectTo: `${origin}/auth/callback`,
      },
    });

    if (error) {
      toast.dismiss("github-login");
      toast.error(error.message);
    }
  };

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
            <a
              href="#"
              className="ml-auto text-sm underline-offset-4 hover:underline"
            >
              Forgot your password?
            </a>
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
          <Button variant="outline" type="button" onClick={handleGithubLogin}>
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
              <path
                d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"
                fill="currentColor"
              />
            </svg>
            Login with GitHub
          </Button>
          <FieldDescription className="text-center">
            Don&apos;t have an account?{" "}
            <a href="#" className="underline underline-offset-4">
              Sign up
            </a>
          </FieldDescription>
        </Field>
      </FieldGroup>
    </form>
  );
}
