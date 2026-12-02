import { useCallback, useEffect, useState } from 'react';
import PinScreen from '@/components/admin/PinScreen';
import AdminDashboard from '@/components/admin/AdminDashboard';

/** La sesión vive solo en memoria: recargar la página vuelve a pedir el PIN. */
export default function Admin() {
  const [session, setSession] = useState(null);
  const logout = useCallback(() => setSession(null), []);

  useEffect(() => {
    const prev = document.title;
    document.title = 'Panel | Organización Alzamendi';
    return () => {
      document.title = prev;
    };
  }, []);

  if (!session) return <PinScreen onAuthenticated={setSession} />;
  return <AdminDashboard session={session} onSessionChange={setSession} onLogout={logout} />;
}
