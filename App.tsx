@import "tailwindcss";
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');

@theme {
  --font-sans: "Inter", ui-sans-serif, system-ui, sans-serif;
}

body {
  @apply bg-slate-50 text-slate-900 font-sans;
}

.chat-container {
  height: calc(100vh - 120px);
}

.markdown-body p {
  @apply mb-2 last:mb-0;
}
