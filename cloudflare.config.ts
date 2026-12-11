import { bindings, defineConfig } from "cf/config";
import * as entrypoint from "./worker/index.mjs" with { type: "cf-worker" };

export default defineConfig({
  worker: {
    name: "hmck-skills-catalog",
    compatibilityDate: "2026-12-11",
    entrypoint,
    env: { ASSETS: bindings.assets() },
    assets: { runWorkerFirst: ["/api/*"], notFoundHandling: "single-page-application" },
  },
});
