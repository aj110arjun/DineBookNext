import { privatePage } from "@/app/siteMetadata.js";

export const metadata = privatePage("Transaction details");

// The screen is rendered by the surrounding layout so it keeps its state when
// only this URL segment changes (as one React Router route did).
export default function Page() {
  return null;
}
