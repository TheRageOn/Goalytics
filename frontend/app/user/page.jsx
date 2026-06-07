/*
 * User Index Page
 * Redirect to user dashboard on page load.
 */

import { redirect } from "next/navigation";

export default function UserIndexPage() {
  redirect("/user/dashboard");
}
