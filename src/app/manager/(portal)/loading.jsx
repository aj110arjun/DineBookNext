import LoadingState from "@/components/ui/LoadingState.jsx";

/** Shown inside the persistent shell while the next screen's route loads. */
export default function Loading() {
  return <LoadingState label="Loading manager page…" />;
}
