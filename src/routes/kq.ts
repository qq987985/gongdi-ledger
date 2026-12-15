import { createFileRoute } from "@tanstack/react-router";
import { lookupPage } from "~/lib/lookup-page.server";
import { selfLookup } from "~/lib/self-service.server";

export const Route = createFileRoute("/kq")({
  server: {
    handlers: {
      GET: async () => lookupPage("kq"),
      POST: async ({ request }) => selfLookup(request, "kq"),
    },
  },
});
