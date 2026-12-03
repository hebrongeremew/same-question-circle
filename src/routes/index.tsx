import { createFileRoute } from "@tanstack/react-router";
import { SameQuestion } from "@/components/sq/SameQuestion";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Same Question — one question a day" },
      { name: "description", content: "One calm question a day, shared with friends and family far away." },
    ],
  }),
  component: SameQuestion,
});
