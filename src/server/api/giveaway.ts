import { defineHandler } from "nitro";
import { formsConfigured, type FormsEnvironment } from "../forms/service";
import { giveawayStatus } from "../forms/giveaway";

export default defineHandler(async (event) => {
  const request = event.req as Request & { runtime?: { cloudflare?: { env?: FormsEnvironment } } };
  const env = request.runtime?.cloudflare?.env ?? {};
  const response = (data: unknown, status = 200) =>
    Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
  if (request.method !== "GET") return response({ error: "method_not_allowed" }, 405);
  try {
    if (formsConfigured(env)) return response(await giveawayStatus(env.FORMS_DB!));
  } catch {
    /* Never offer the form if storage is unavailable. */
  }
  return response({ error: "unavailable" }, 503);
});
