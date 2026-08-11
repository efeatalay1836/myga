"use client";

import { use, useActionState } from "react";
import { login } from "./actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { t } from "@/lib/i18n/tr";

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ reason?: string }>;
}) {
  const [state, action, pending] = useActionState(login, undefined);
  // Only set when the proxy redirected here because the session was missing
  // or expired - not on a normal, direct visit to /login (e.g. after
  // signing out, which redirects here without this param).
  const sessionExpired = use(searchParams).reason === "session_expired";

  return (
    <div className="flex flex-1 items-center justify-center px-4 py-12">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle className="text-xl">{t.auth.signIn}</CardTitle>
          <CardDescription className="text-base">{t.auth.subtitle}</CardDescription>
        </CardHeader>
        <CardContent>
          {sessionExpired && (
            <p className="mb-4 rounded-lg border border-border bg-muted px-3 py-2 text-base text-foreground">
              {t.auth.sessionPrompt}
            </p>
          )}
          <form action={action} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="email">{t.auth.email}</Label>
              <Input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                className="h-11 text-base"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="password">{t.auth.password}</Label>
              <Input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                className="h-11 text-base"
              />
            </div>
            {state?.error && (
              <p className="text-base text-destructive">{state.error}</p>
            )}
            <Button
              type="submit"
              disabled={pending}
              className="mt-2 h-11 w-full text-base"
            >
              {pending ? t.auth.signingIn : t.auth.signIn}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
