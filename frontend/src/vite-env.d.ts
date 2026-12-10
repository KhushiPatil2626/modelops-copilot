/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Backend API base URL for production (e.g. https://your-api.onrender.com) */
  readonly VITE_API_BASE_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
