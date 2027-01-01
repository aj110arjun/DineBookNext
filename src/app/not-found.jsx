import { NotFoundPage } from "@/components/AppExperience.jsx";

export const metadata = { title: "Page not found" };

/** Shown for notFound() calls; unknown URLs redirect to sign-in (see app/[...unknown]). */
export default function NotFound() {
  return <NotFoundPage />;
}
