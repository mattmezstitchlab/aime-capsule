import { createFileRoute } from "@tanstack/react-router";
import { Shell } from "@/components/aime/Nav";
import { SpaceRoom } from "@/components/aime/SpaceRoom";

export const Route = createFileRoute("/espaces/$spaceId")({
  component: function SpacePage() {
    const { spaceId } = Route.useParams();
    const lock = spaceId === "space-mariage";
    return (
      <Shell lock={lock}>
        <SpaceRoom spaceId={spaceId} />
      </Shell>
    );
  },
});
