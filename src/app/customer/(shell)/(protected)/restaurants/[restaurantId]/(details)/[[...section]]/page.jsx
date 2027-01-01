import { redirect } from "next/navigation";
import { privatePage } from "@/app/siteMetadata.js";

export const metadata = privatePage("Restaurant details");

// The layout renders the details screen so switching sections keeps its state.
// React Router's optional `:section?` matched at most one extra segment; any
// longer URL fell through to the `*` route, which sends visitors to sign-in.
export default async function Page({ params }) {
  const { section = [] } = await params;
  if (section.length > 1) redirect("/customer/login");
  return null;
}
