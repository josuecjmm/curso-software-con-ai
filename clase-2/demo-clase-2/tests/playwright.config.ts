import { defineConfig, devices } from "@playwright/test";
import { PUERTO_API_PRUEBAS, PUERTO_WEB_PRUEBAS } from "./constantes.ts";

// Las pruebas levantan su PROPIO backend y frontend, en otros puertos y con otra
// base de datos (backend/database/test.db), para no tocar lo que tienes en desarrollo.
export default defineConfig({
  testDir: ".",
  fullyParallel: false, // todas las pruebas comparten la misma base de datos
  workers: 1,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    {
      name: "api",
      testMatch: /api\.spec\.ts/,
      use: { baseURL: `http://localhost:${PUERTO_API_PRUEBAS}` },
    },
    {
      name: "frontend",
      testMatch: /frontend\.spec\.ts/,
      use: {
        ...devices["Desktop Chrome"],
        baseURL: `http://localhost:${PUERTO_WEB_PRUEBAS}`,
        launchOptions: { slowMo: Number(process.env.SLOWMO ?? 0) }, // npm run test:show
      },
    },
  ],
  webServer: [
    {
      command: "node server.ts",
      cwd: "../backend",
      url: `http://localhost:${PUERTO_API_PRUEBAS}/api/salud`,
      env: { API_PORT: String(PUERTO_API_PRUEBAS), DB_FILE: "database/test.db", DB_RESET: "1", LOG: "0" },
      reuseExistingServer: false,
    },
    {
      command: "npx vite",
      cwd: "../frontend",
      url: `http://localhost:${PUERTO_WEB_PRUEBAS}`,
      env: { API_PORT: String(PUERTO_API_PRUEBAS), WEB_PORT: String(PUERTO_WEB_PRUEBAS) },
      reuseExistingServer: false,
    },
  ],
});
