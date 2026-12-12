import { useQuery } from '@tanstack/react-query';
import { Search, ShieldCheck, Sparkles, Store } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ProductCardSkeleton } from '@/components/skeletons/ProductCardSkeleton';
import { StoreCardSkeleton } from '@/components/skeletons/StoreCardSkeleton';
import { healthService } from '@/services/health.service';
import { formatMoney } from '@/utils/currency.util';

export function HomePage() {
  const { data: health, isLoading: isCheckingHealth } = useQuery({
    queryKey: ['system-health'],
    queryFn: healthService.check,
    retry: 1,
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Hero amigable con jerarquía visual clara */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 px-6 py-12 text-white shadow-lg sm:px-12 sm:py-16">
        <div className="max-w-2xl">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="info" className="border-blue-400/30 bg-blue-500/20 text-blue-100">
              <Sparkles className="h-3.5 w-3.5" />
              Pequeñas tiendas verificadas
            </Badge>
            {isCheckingHealth ? (
              <Badge tone="neutral" className="border-white/15 bg-white/10 text-slate-200">
                Conectando con API...
              </Badge>
            ) : health?.status === 'ok' ? (
              <Badge tone="success" className="border-emerald-400/30 bg-emerald-500/20 text-emerald-100">
                <ShieldCheck className="h-3.5 w-3.5" />
                API y PostgreSQL en línea
              </Badge>
            ) : (
              <Badge tone="warning" className="border-amber-400/30 bg-amber-500/20 text-amber-100">
                API local pendiente de iniciar
              </Badge>
            )}
          </div>

          <h1 className="mt-5 text-3xl font-extrabold tracking-tight sm:text-5xl">
            Descubre tiendas locales y pide directo sin complicaciones
          </h1>
          <p className="mt-4 text-base text-slate-300 sm:text-lg">
            Explora catálogos actualizados en {formatMoney(0).replace('0,00', '').trim()} (BOB) y otras monedas, compara productos y realiza tu pedido en segundos.
          </p>

          <div className="mt-8 flex max-w-xl flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-5 w-5 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                placeholder="Buscar productos o tiendas..."
                className="h-12 w-full rounded-xl border border-white/15 bg-white/10 pr-4 pl-11 text-sm text-white placeholder:text-slate-300 focus:border-blue-400 focus:bg-white/15 focus:outline-none"
                readOnly
              />
            </div>
            <Button size="lg" className="shrink-0">
              Explorar catálogo
            </Button>
          </div>
        </div>
      </section>

      {/* Sección Tiendas Destacadas (Skeletons estructurales listos para Fase 4) */}
      <section className="mt-12">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="flex items-center gap-2 text-xl font-bold text-slate-900">
              <Store className="h-5 w-5 text-blue-600" />
              Tiendas destacadas
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Base visual y skeletons estructurales listos para conectar con el catálogo real.
            </p>
          </div>
        </div>

        <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <StoreCardSkeleton />
          <StoreCardSkeleton />
          <StoreCardSkeleton />
        </div>
      </section>

      {/* Sección Productos Recientes */}
      <section className="mt-12">
        <h2 className="text-xl font-bold text-slate-900">Productos recientes</h2>
        <div className="mt-5 grid gap-5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
          <ProductCardSkeleton />
          <ProductCardSkeleton />
          <ProductCardSkeleton />
          <ProductCardSkeleton />
        </div>
      </section>
    </div>
  );
}
