import tailwindcss from "@tailwindcss/vite";

export default defineNuxtConfig({
  compatibilityDate: "2026-12-01",
  devtools: { enabled: false },
  // Receipts live in the browser (IndexedDB), so pages render on the client.
  // The server only reads receipts: server/api/extract.post.ts.
  ssr: false,
  css: ["~/assets/css/main.css"],
  vite: { plugins: [tailwindcss()] },
  app: {
    head: {
      htmlAttrs: { lang: "en" },
      title: "Bonnetjes: receipt scanner",
      meta: [
        {
          name: "description",
          content:
            "Snap a receipt, let AI read merchant, date, total and Belgian VAT, check it and export it for your accountant.",
        },
      ],
      link: [{ rel: "icon", href: "/favicon.ico" }],
    },
  },
});
