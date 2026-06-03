import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Thomas-standard: port 5180 + åbn browser automatisk ved opstart
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5180,
    open: true,
    strictPort: false,
  },
});
