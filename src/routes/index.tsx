import { createFileRoute } from "@tanstack/react-router";
import { Shell } from "@/components/aime/Nav";
import { DiscoverView } from "@/components/aime/DiscoverView";

export const Route = createFileRoute("/")({
  component: () => (
    <Shell>
      <DiscoverView />
    </Shell>
  ),
});
