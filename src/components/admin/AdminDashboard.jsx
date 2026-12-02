import { useCallback, useEffect, useRef, useState } from 'react';
import { Inbox, Loader2, LogOut, Search } from 'lucide-react';
import { invokeFunction } from '@/api/apiClient';
import BrandLogo from '@/components/BrandLogo';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/components/ui/use-toast';
import StatsRow from '@/components/admin/StatsRow';
import RequestCard from '@/components/admin/RequestCard';
import SettingsCard from '@/components/admin/SettingsCard';
import { STATUS_LABELS, STATUSES } from '@/lib/brand';

const ALL = 'todos';

function ListSkeleton() {
  return (
    <div className="space-y-4" aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <div key={i} className="rounded-2xl border border-border bg-card p-6">
          <div className="h-4 w-40 animate-pulse rounded bg-muted" />
          <div className="mt-3 h-3 w-56 animate-pulse rounded bg-muted" />
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <div className="h-3 w-full animate-pulse rounded bg-muted" />
            <div className="h-3 w-full animate-pulse rounded bg-muted" />
          </div>
          <div className="mt-6 h-8 w-full animate-pulse rounded-full bg-muted" />
        </div>
      ))}
    </div>
  );
}

export default function AdminDashboard({ session, onSessionChange, onLogout }) {
  const { toast } = useToast();
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState(ALL);
  const [items, setItems] = useState([]);
  const [stats, setStats] = useState(null);
  const [cursor, setCursor] = useState(null);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState(null);
  const requestSeq = useRef(0);

  const pinRef = useRef(session.pin);
  pinRef.current = session.pin;

  const handleUnauthorized = useCallback(
    (message) => {
      toast({ variant: 'destructive', title: 'Sesión cerrada', description: message });
      onLogout();
    },
    [onLogout, toast],
  );

  // Debounce del buscador (400 ms)
  useEffect(() => {
    const t = setTimeout(() => setSearch(searchInput.trim()), 400);
    return () => clearTimeout(t);
  }, [searchInput]);

  const fetchPage = useCallback(
    async ({ append = false, from = null } = {}) => {
      const seq = ++requestSeq.current;
      append ? setLoadingMore(true) : setLoading(true);
      if (!append) setError('');
      try {
        const res = await invokeFunction('adminApi', {
          action: 'list',
          pin: pinRef.current,
          search,
          status: status === ALL ? undefined : status,
          cursor: from,
        });
        if (seq !== requestSeq.current) return;
        if (!res?.ok) {
          if (res?.error?.startsWith('Sesión no autorizada')) return handleUnauthorized(res.error);
          if (append) {
            toast({ variant: 'destructive', title: 'No se pudieron cargar más solicitudes', description: res?.error });
          } else {
            setError(res?.error || 'No pudimos cargar las solicitudes.');
          }
          return;
        }
        setItems((prev) => (append ? [...prev, ...res.items] : res.items));
        setCursor(res.next_cursor);
        setHasMore(res.has_more);
        setStats(res.stats);
      } catch {
        if (seq !== requestSeq.current) return;
        if (append) toast({ variant: 'destructive', title: 'No se pudieron cargar más solicitudes' });
        else setError('No pudimos cargar las solicitudes. Revisá tu conexión e intentá nuevamente.');
      } finally {
        if (seq === requestSeq.current) {
          setLoading(false);
          setLoadingMore(false);
        }
      }
    },
    [search, status, handleUnauthorized, toast],
  );

  useEffect(() => {
    fetchPage();
  }, [fetchPage]);

  const handleStatusChange = async (record, nextStatus) => {
    if (record.status === nextStatus) return;
    const previous = record.status;
    setUpdatingId(record.id);
    setItems((list) => list.map((r) => (r.id === record.id ? { ...r, status: nextStatus } : r)));
    const rollback = () => setItems((list) => list.map((r) => (r.id === record.id ? { ...r, status: previous } : r)));
    try {
      const res = await invokeFunction('adminApi', {
        action: 'updateStatus',
        pin: pinRef.current,
        id: record.id,
        status: nextStatus,
      });
      if (!res?.ok) {
        rollback();
        if (res?.error?.startsWith('Sesión no autorizada')) return handleUnauthorized(res.error);
        toast({ variant: 'destructive', title: 'No se pudo cambiar el estado', description: res?.error });
        return;
      }
      setStats(res.stats);
      setItems((list) => {
        const updated = list.map((r) => (r.id === record.id ? res.record : r));
        // si hay filtro por estado, la solicitud sale de la vista
        return status !== ALL ? updated.filter((r) => r.status === status) : updated;
      });
      toast({ title: 'Estado actualizado', description: `${record.full_name}: ${STATUS_LABELS[nextStatus]}.` });
    } catch {
      rollback();
      toast({ variant: 'destructive', title: 'No se pudo cambiar el estado', description: 'Intentá nuevamente.' });
    } finally {
      setUpdatingId(null);
    }
  };

  const filtering = Boolean(search) || status !== ALL;

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-40 border-b border-border bg-card/85 backdrop-blur-lg">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5">
          <div className="flex min-w-0 items-center gap-3">
            <BrandLogo className="w-24 sm:w-28" />
            <span className="hidden text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground sm:inline">
              Panel de administración
            </span>
          </div>
          <Button variant="outline" size="sm" onClick={onLogout}>
            <LogOut aria-hidden="true" />
            Salir
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-5 py-8 sm:py-10">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-muted-foreground">Cotizaciones</p>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-brand">Solicitudes recibidas</h1>
        </div>

        <StatsRow stats={stats} loading={loading} />

        <div className="grid items-start gap-6 lg:grid-cols-[1.6fr_1fr]">
          <section aria-label="Listado de solicitudes" className="min-w-0 space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <Label htmlFor="admin-search" className="sr-only">
                  Buscar solicitudes
                </Label>
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <Input
                  id="admin-search"
                  type="search"
                  placeholder="Buscar por cliente, marca o modelo..."
                  value={searchInput}
                  maxLength={80}
                  onChange={(e) => setSearchInput(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger className="sm:w-[190px]" aria-label="Filtrar por estado">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={ALL}>Todos los estados</SelectItem>
                  {STATUSES.map((s) => (
                    <SelectItem key={s} value={s}>
                      {STATUS_LABELS[s]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {loading ? (
              <ListSkeleton />
            ) : error ? (
              <div role="alert" className="rounded-2xl border border-destructive/20 bg-destructive/5 p-6 text-center">
                <p className="text-sm font-medium text-destructive">{error}</p>
                <Button variant="outline" size="sm" className="mt-4" onClick={() => fetchPage()}>
                  Reintentar
                </Button>
              </div>
            ) : items.length === 0 ? (
              <div className="flex flex-col items-center rounded-2xl border border-dashed border-border bg-card px-6 py-14 text-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-soft text-brand">
                  <Inbox className="h-6 w-6" aria-hidden="true" />
                </span>
                {filtering ? (
                  <>
                    <h2 className="mt-5 font-heading text-base font-bold text-brand">No encontramos solicitudes</h2>
                    <p className="mt-1.5 max-w-sm text-sm text-muted-foreground">
                      Probá con otra búsqueda o cambiá el filtro de estado.
                    </p>
                    <Button
                      variant="outline"
                      size="sm"
                      className="mt-5"
                      onClick={() => {
                        setSearchInput('');
                        setSearch('');
                        setStatus(ALL);
                      }}
                    >
                      Limpiar filtros
                    </Button>
                  </>
                ) : (
                  <>
                    <h2 className="mt-5 font-heading text-base font-bold text-brand">No hay solicitudes todavía</h2>
                    <p className="mt-1.5 max-w-sm text-sm text-muted-foreground">
                      Las cotizaciones que envíen tus clientes van a aparecer acá automáticamente.
                    </p>
                  </>
                )}
              </div>
            ) : (
              <>
                <div className="space-y-4">
                  {items.map((r) => (
                    <RequestCard
                      key={r.id}
                      request={r}
                      updating={updatingId === r.id}
                      onStatusChange={handleStatusChange}
                    />
                  ))}
                </div>
                {hasMore && (
                  <div className="flex justify-center pt-2">
                    <Button
                      variant="outline"
                      onClick={() => fetchPage({ append: true, from: cursor })}
                      disabled={loadingMore}
                    >
                      {loadingMore && <Loader2 className="animate-spin" aria-hidden="true" />}
                      Cargar más solicitudes
                    </Button>
                  </div>
                )}
              </>
            )}
          </section>

          <aside className="lg:sticky lg:top-24">
            <SettingsCard
              session={session}
              onSaved={(next) => onSessionChange({ ...session, ...next })}
              onUnauthorized={handleUnauthorized}
            />
          </aside>
        </div>
      </main>
    </div>
  );
}
