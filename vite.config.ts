import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Catatan:
// Untuk demo via tunnel (ngrok/trycloudflare), HMR websocket sering bermasalah dan memunculkan error di console.
// Default: matikan HMR agar pengalaman di HP stabil (tidak ada error websocket).
// Jika butuh HMR saat development lokal, jalankan:
//   VITE_ENABLE_HMR=1 npm run dev
const enableHmr = process.env.VITE_ENABLE_HMR === "1";

export default defineConfig({
  plugins: [react()],
  server: {
    host: "0.0.0.0",
    port: 8080,
    strictPort: true,
    // Penting untuk akses via tunnel (ngrok/trycloudflare).
    // Catatan: pada beberapa versi Vite, `allowedHosts: true` masih bisa tetap memblokir host tertentu.
    // Jadi kita whitelist domain tunnel yang umum dipakai.
    allowedHosts: [
      "localhost",
      "127.0.0.1",
      "192.168.64.80",
      ".ngrok-free.dev",
      ".trycloudflare.com",
    ],
    hmr: enableHmr ? undefined : false,
  },
  build: {
    // PERF: split chunk vendor agar initial load lebih ringan
    // (Vite 8 uses Rolldown; gunakan advancedChunks untuk kontrol code-splitting)
    rollupOptions: {
      output: {
        // Rolldown (Vite 8): gunakan codeSplitting (pengganti advancedChunks)
        // @ts-ignore
        codeSplitting: {
          groups: [
            { name: "react-vendor", test: /\/node_modules\/(?:react|react-dom|react-router-dom)\// },
            { name: "mui-vendor", test: /\/node_modules\/(?:@mui|@emotion)\// },
            { name: "motion-vendor", test: /\/node_modules\/framer-motion\// },
            { name: "storage-vendor", test: /\/node_modules\/localforage\// },
          ],
        }
      },
    },
    chunkSizeWarningLimit: 800,
    sourcemap: false,
  },
});
