import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/application")({
  beforeLoad: () => {
    throw redirect({ to: "/espaces/$spaceId", params: { spaceId: "space-mariage" } });
  },
});
