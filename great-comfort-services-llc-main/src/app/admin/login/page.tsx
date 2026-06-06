import { redirect } from "next/navigation";
import { AlertCircle, LockKeyhole } from "lucide-react";
import { loginAdminAction } from "@/app/admin/login/actions";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getAdminSession, isAdminAuthConfigured } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

type LoginSearchParams = Promise<Record<string, string | string[] | undefined>>;

function firstParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function AdminLoginPage({ searchParams }: { searchParams: LoginSearchParams }) {
  const [session, params] = await Promise.all([getAdminSession(), searchParams]);

  if (session) {
    redirect("/admin");
  }

  const error = firstParam(params.error);

  return (
    <main className="mx-auto flex min-h-[70vh] max-w-md items-center px-5 py-12">
      <Card className="w-full">
        <CardHeader>
          <div className="mb-2 flex size-11 items-center justify-center rounded-lg bg-[#fff8eb] text-[#8a6817]">
            <LockKeyhole className="size-5" />
          </div>
          <CardTitle className="text-2xl font-black text-[#0a2647]">Admin login</CardTitle>
          <CardDescription>Sign in to manage bookings and callback requests.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
          {!isAdminAuthConfigured() ? (
            <Alert>
              <AlertCircle className="size-4" />
              <AlertTitle>Admin account is not configured</AlertTitle>
              <AlertDescription>Add `ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH`, and `ADMIN_SESSION_SECRET` to enable login.</AlertDescription>
            </Alert>
          ) : null}

          {error === "invalid" ? (
            <Alert variant="destructive">
              <AlertCircle className="size-4" />
              <AlertTitle>Login failed</AlertTitle>
              <AlertDescription>Check the email and password, then try again.</AlertDescription>
            </Alert>
          ) : null}

          <form action={loginAdminAction} className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="admin-email">Email</Label>
              <Input id="admin-email" name="email" type="email" autoComplete="username" required />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="admin-password">Password</Label>
              <Input id="admin-password" name="password" type="password" autoComplete="current-password" required />
            </div>
            <Button type="submit" className="h-10 bg-[#0a2647] text-white hover:bg-[#133a62]">
              Sign in
            </Button>
          </form>
        </CardContent>
      </Card>
    </main>
  );
}
