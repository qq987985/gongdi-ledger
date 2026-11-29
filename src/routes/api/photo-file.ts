import { createFileRoute } from "@tanstack/react-router";
import { readFile } from "node:fs/promises";
import { persistOn } from "~/lib/paths.server";
import { findPhotoPath } from "~/lib/assets.server";
import { withTenant } from "~/lib/accounts.server";

function kindOf(v: string | null) {
  if (v === "id" || v === "idFront" || v === "idBack" || v === "bank" || v === "ic") return v === "idFront" ? "id" : v;
  return null;
}

export const Route = createFileRoute("/api/photo-file")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        if (!persistOn()) return new Response("no", { status: 404 });
        const url = new URL(request.url);
        const name = url.searchParams.get("name") || "";
        const kind = kindOf(url.searchParams.get("kind"));
        if (!name || !kind) return new Response("no", { status: 404 });
        return withTenant(
          request,
          async () => {
            const hit = await findPhotoPath(name, kind);
            if (!hit) return new Response("no", { status: 404 });
            const buf = await readFile(hit.path);
            return new Response(buf, {
              headers: {
                "content-type": hit.mime,
                "x-content-type-options": "nosniff",
                "cache-control": "private, no-store",
                "content-disposition": `inline; filename*=UTF-8''${encodeURIComponent(hit.file)}`,
              },
            });
          },
          "people.view",
        );
      },
    },
  },
});
