/*
 * Admin Index Page
 * Redirect to admin dashboard on page load.
 */

import { redirect } from "next/navigation";

export default function AdminIndexPage() {
  redirect("/admin/dashboard");
}
