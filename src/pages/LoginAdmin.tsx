import React, { useState } from 'react';
import fondoBarber from '../assets/fondoBarber.jpg';
import { IconoMarcaAgua } from '../components/common/IconoMarcaAgua';

interface LoginAdminProps {
  onLoginExitoso: () => void;
}

export const LoginAdmin: React.FC<LoginAdminProps> = ({ onLoginExitoso }) => {
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setCargando(true);

    try {
      const response = await fetch('http://localhost:4000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ correo, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'No se pudo iniciar sesión');
        setCargando(false);
        return;
      }

      localStorage.setItem('cloudbarber_token', data.token);
      localStorage.setItem('cloudbarber_admin', JSON.stringify(data.admin));
      onLoginExitoso();
    } catch {
      setError('Error de conexión con el servidor');
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#272F4A] p-4">
      <img
        src={fondoBarber}
        alt=""
        aria-hidden="true"
        className="login-background-pan pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(115deg,rgba(22,27,44,0.76)_0%,rgba(39,47,74,0.55)_52%,rgba(22,27,44,0.78)_100%)]"
      />
      <IconoMarcaAgua
        tipo="servicios"
        className="pointer-events-none absolute -left-12 top-1/4 h-72 w-72 -rotate-12 text-[#D9D9D9]/[0.08]"
      />
      <IconoMarcaAgua
        tipo="barberia"
        className="pointer-events-none absolute -bottom-16 -right-10 h-80 w-80 rotate-12 text-[#D9D9D9]/[0.08]"
      />
      <div className="relative w-full max-w-md overflow-hidden rounded-2xl border border-[#272F4A] bg-[#161B2C]/95 shadow-2xl shadow-black/30">
        <div className="border-b border-[#272F4A] bg-[linear-gradient(115deg,#272F4A_0%,#161B2C_100%)] px-6 py-7">
          <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl border border-[#D9D9D9]/20 bg-[#161B2C]/60 text-xl text-[#D9D9D9] shadow-inner">
            ✂
          </div>
          <span className="mb-2 inline-flex rounded-full border border-[#D9D9D9]/15 bg-[#161B2C]/40 px-2.5 py-1 text-[10px] font-semibold tracking-[0.18em] text-[#D9D9D9]/65">
            CLOUDBARBER · ADMIN
          </span>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#D9D9D9]">Panel de Administración</h1>
          <p className="mt-1 text-sm leading-6 text-[#D9D9D9]/60">Ingresa tus credenciales para gestionar CloudBarber.</p>
        </div>

        {error && (
          <div role="alert" className="mx-6 mt-5 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5 p-6">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#D9D9D9]/70">Correo electrónico</label>
            <input
              type="email"
              required
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
              placeholder="admin@cloudbarber.com"
              className="w-full rounded-xl border border-[#272F4A] bg-[#272F4A]/35 px-3.5 py-3 text-sm text-[#D9D9D9] transition-colors placeholder:text-[#D9D9D9]/30 focus:border-[#D9D9D9]/55 focus:outline-none focus:ring-2 focus:ring-[#272F4A]"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#D9D9D9]/70">Contraseña</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-[#272F4A] bg-[#272F4A]/35 px-3.5 py-3 text-sm text-[#D9D9D9] transition-colors placeholder:text-[#D9D9D9]/30 focus:border-[#D9D9D9]/55 focus:outline-none focus:ring-2 focus:ring-[#272F4A]"
            />
          </div>

          <button
            type="submit"
            disabled={cargando}
            className="w-full rounded-xl bg-[#D9D9D9] py-3 text-sm font-bold text-[#161B2C] shadow-lg shadow-black/15 transition hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9D9D9] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {cargando ? 'Verificando...' : 'Iniciar sesión'}
          </button>
        </form>
      </div>
    </div>
  );
};