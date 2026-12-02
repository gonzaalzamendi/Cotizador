import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import Home from '@/pages/Home';
import NotFound from '@/pages/NotFound';
import Toaster from '@/components/ui/toaster';

const Admin = lazy(() => import('@/pages/Admin'));

function PageLoader() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background" role="status" aria-label="Cargando">
      <Loader2 className="h-6 w-6 animate-spin text-brand" aria-hidden="true" />
    </div>
  );
}

export default function App() {
  return (
    <>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
      <Toaster />
    </>
  );
}
