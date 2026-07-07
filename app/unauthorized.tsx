import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ShieldAlert } from "lucide-react";

export default function UnauthorizedPage() {
  return (
    <div className="flex min-h-screen w-full flex-col items-center justify-center gap-6 bg-background text-center p-4">
      <div className="flex h-20 w-20 items-center justify-center rounded-full bg-destructive/10 text-destructive">
        <ShieldAlert className="h-10 w-10" />
      </div>
      <div className="space-y-2">
        <h1 className="text-4xl font-bold tracking-tight">
          Unauthorized Access
        </h1>
        <p className="text-muted-foreground text-lg max-w-sm mx-auto">
          You don&apos;t have permission to view this page or your session has
          expired.
        </p>
      </div>
      <Button asChild size="lg" className="mt-4">
        <Link href="/login">Return to Login</Link>
      </Button>
    </div>
  );
}
