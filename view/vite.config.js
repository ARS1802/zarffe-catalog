import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { portaAPI, portaView, chaveAPI } from "../controller/config.js";
// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  define: {
    "import.meta.env.API_PORT": JSON.stringify(String(portaAPI)),
    "import.meta.env.API_KEY": JSON.stringify(chaveAPI),
  },
  server: { host: "127.0.0.1", port: portaView, strictPort: true },
});
