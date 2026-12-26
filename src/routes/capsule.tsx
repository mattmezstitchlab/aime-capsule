import { createFileRoute } from "@tanstack/react-router";
import { Shell } from "@/components/aime/Nav";
import { CapsuleView } from "@/components/aime/CapsuleView";

export const Route = createFileRoute("/capsule")({
  component: () => (
    <Shell>
      <CapsuleView />
    </Shell>
  ),
});
