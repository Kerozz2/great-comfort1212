"use server";

import { redirect } from "next/navigation";
import { authenticateAdmin, clearAdminSession, createAdminSession } from "@/lib/admin-auth";

export async function loginAdminAction(formData: FormData) {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  const authenticated = await authenticateAdmin(email, password);

  if (!authenticated) {
    redirect("/admin/login?error=invalid");
  }

  await createAdminSession(email);
  redirect("/admin");
}

export async function logoutAdminAction() {
  await clearAdminSession();
  redirect("/admin/login");
}
