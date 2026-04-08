import { useState } from 'react';
import { useRouter } from 'expo-router';
import { useAuth } from '@/hooks/use-auth';

export default function LoginPage() {
  const router = useRouter();
  const { isAuthenticated, loading } = useAuth();
  const [error, setError] = useState('');

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-gray-600">Cargando...</p>
        </div>
      </div>
    );
  }

  if (isAuthenticated) {
    router.push('/(tabs)' as any);
    return null;
  }

  const handleLogin = async () => {
    try {
      // Redirigir a OAuth
      window.location.href = `${process.env.NEXT_PUBLIC_API_URL}/auth/login`;
    } catch (err) {
      setError('Error al iniciar sesión');
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 px-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-xl p-8">
          {/* Logo */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-primary rounded-full mb-4">
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h1 className="text-3xl font-bold text-foreground">Registro de Kilómetros</h1>
            <p className="text-muted mt-2">Panel de Supervisión</p>
          </div>

          {/* Error message */}
          {error && (
            <div className="mb-6 p-4 bg-error/10 border border-error rounded-lg">
              <p className="text-error text-sm">{error}</p>
            </div>
          )}

          {/* Login form */}
          <div className="space-y-6">
            <div>
              <p className="text-gray-600 text-center mb-6">
                Inicia sesión como supervisor para validar y gestionar los registros de viajes.
              </p>
            </div>

            <button
              onClick={handleLogin}
              className="w-full bg-primary hover:bg-primary/90 text-white font-semibold py-3 px-4 rounded-lg transition duration-200 active:scale-95"
            >
              Iniciar Sesión
            </button>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-gray-500">Acceso seguro</span>
              </div>
            </div>

            <p className="text-center text-sm text-muted">
              Solo supervisores autorizados pueden acceder a este panel.
            </p>
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-muted text-sm mt-8">
          © 2026 Registro de Kilómetros. Todos los derechos reservados.
        </p>
      </div>
    </div>
  );
}
