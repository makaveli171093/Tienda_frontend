# Tienda Marketplace — Frontend Web

Aplicación web multi-tienda construida con **React + TypeScript + Vite + Tailwind CSS + TanStack Query**.

## Requisitos locales
- Node.js >= 20

## Configuración rápida
1. Copia `.env.example` a `.env`:
   ```powershell
   Copy-Item .env.example .env
   ```
2. Instala dependencias e inicia el servidor de desarrollo:
   ```powershell
   npm install
   npm run dev
   ```
   - Aplicación web: `http://localhost:5173`

## Organización por responsabilidad técnica (`src/`)
- `pages/` — Vistas separadas por rol (`public/`, `auth/`, `vendor/`, `admin/`)
- `components/` — `ui/`, `skeletons/`, `layout/`, `domain/`
- `services/` — Cliente Axios y servicios HTTP
- `hooks/` — Hooks de TanStack Query y lógica reutilizable
- `schemas/` — Validaciones Zod
- `stores/` — Estado global ligero (Zustand)
- `routes/` — Enrutado con lazy loading y guards
- `types/`, `constants/`, `utils/`, `styles/`

## Scripts de calidad
- `npm run typecheck` — Validación estricta TypeScript
- `npm run lint` — ESLint
- `npm run build` — Build de producción
