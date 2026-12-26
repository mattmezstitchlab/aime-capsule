import { createFileRoute } from "@tanstack/react-router";
import { Shell } from "@/components/aime/Nav";
import { SpacesView } from "@/components/aime/SpacesView";

export const Route = createFileRoute("/espaces/")({
  component: () => (
    <Shell>
      <SpacesView />
    </Shell>
  ),
});
