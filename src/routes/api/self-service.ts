import { createFileRoute } from "@tanstack/react-router";
import { withTenant, type NeedSpec } from "~/lib/accounts.server";
import { readLookupSettings, writeLookupSettings, validSource, reply } from "~/lib/self-service.server";

const access: NeedSpec = ["people.view", "photos.view", "attendance.view"];

export const Route = createFileRoute("/api/self-service")({
  server: {
    handlers: {
      GET: async ({ request }) => withTenant(request, (tenant) => readLookupSettings(tenant)
        .catch(() => reply({ error: "无法读取查询设置" }, 503)), access),
      PUT: async ({ request }) => withTenant(request, (tenant) => {
        if (!validSource(request)) return Response.json({ error: "请从设置页面操作" }, { status: 403 });
        return writeLookupSettings(request, tenant)
          .catch(() => reply({ error: "未能确认设置结果，请刷新核对" }, 503));
      }, access),
    },
  },
});
