import type { APIRoute } from "astro";
import catalog from "../data/solution-catalog.json";

// Unified solution catalog (solution-catalog/1):
// https://www.finddatatech.cloud/solution-catalog.json
// Generated from domains.json + solution-families.json by
// scripts/build-solution-catalog.js in the paas repository; the copy under
// src/data is checked by scripts/check-solution-catalog.mjs on every build.
export const GET: APIRoute = () => {
  return new Response(JSON.stringify(catalog, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "public, max-age=300",
    },
  });
};