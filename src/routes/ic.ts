import { createFileRoute } from "@tanstack/react-router";
import { lookupPage } from "~/lib/lookup-page.server";
import { selfLookup } from "~/lib/self-service.server";

export const Route = createFileRoute("/ic")({
  server: {
    handlers: {
      GET: async () => lookupPage("ic"),
      POST: async ({ request }) => selfLookup(request, "ic"),
    },
  },
});
