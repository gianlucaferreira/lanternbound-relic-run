import { createFileRoute } from "@tanstack/react-router";
import { GamePage } from "@/components/GamePage";

export const Route = createFileRoute("/character-test")({
  component: () => <GamePage mode="character-test" />,
});
