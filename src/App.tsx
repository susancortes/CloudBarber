import { useEffect, useState } from 'react';
import { BarraLateral } from './components/estructura/BarraLateral';
import { Encabezado } from './components/estructura/Encabezado';
import { Panel } from './pages/Panel';
import { Citas } from './pages/Citas';
import { Barberos } from './pages/Barberos';
import { Servicios } from './pages/Servicios';
import { Paquetes } from './pages/Paquetes';
import { LoginAdmin } from './pages/LoginAdmin';
import { crearCita, guardarCita, obtenerCitas, type NuevaCita } from './services/citasApi';
import type { Cita } from './types';

const convertirFechaCitaAISO = (fecha: string) => {
  const [dia, mes, anio] = fecha.split('/');
  return dia && mes && anio ? `${anio}-${mes}-${dia}` : '';
};

export function App() {
  const [sesionActiva, setSesionActiva] = useState(false);
  const [verificandoSesion, setVerificandoSesion] = useState(true);
  const [paginaActual, setPaginaActual] = useState<string>('panel');
  const [errorCitas, setErrorCitas] = useState('');
  const [citasCargadas, setCitasCargadas] = useState(false);
  const [fechaFiltroCitas, setFechaFiltroCitas] = useState('');
  const [solicitudCita, setSolicitudCita] = useState<{ id: string | null; token: number }>({
    id: null,
    token: 0,
  });
  const cargandoCitas = sesionActiva && !citasCargadas;

  // Estado global de las citas para que no se reinicien al cambiar de pantalla
  const [citas, setCitas] = useState<Cita[]>([]);

  useEffect(() => {
    const verificarSesion = async () => {
      const token = localStorage.getItem('cloudbarber_token');
      if (!token) {
        setVerificandoSesion(false);
        return;
      }

      try {
        const response = await fetch('http://localhost:4000/api/auth/verify', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!response.ok) throw new Error('Sesión inválida');
        setSesionActiva(true);
      } catch {
        localStorage.removeItem('cloudbarber_token');
        localStorage.removeItem('cloudbarber_admin');
        setSesionActiva(false);
      } finally {
        setVerificandoSesion(false);
      }
    };

    void verificarSesion();
  }, []);

  useEffect(() => {
    if (!sesionActiva) return;

    let cancelado = false;
    const cargarCitas = async () => {
      try {
        const citasGuardadas = await obtenerCitas();
        if (cancelado) return;

        setCitas(citasGuardadas);
        setErrorCitas('');
      } catch (error) {
        if (!cancelado) {
          setErrorCitas(
            error instanceof Error ? error.message : 'No se pudieron cargar las citas.',
          );
        }
      } finally {
        if (!cancelado) setCitasCargadas(true);
      }
    };

    void cargarCitas();
    return () => {
      cancelado = true;
    };
  }, [sesionActiva, paginaActual]);

  const handleActualizarCita = async (citaActualizada: Cita) => {
    await guardarCita(citaActualizada);
    setCitas((prev) => prev.map((cita) => (cita.id === citaActualizada.id ? citaActualizada : cita)));
    setErrorCitas('');
  };

  const handleCrearCita = async (citaNueva: NuevaCita): Promise<Cita> => {
    const citaCreada = await crearCita(citaNueva);
    setCitas((prev) => [citaCreada, ...prev]);
    setErrorCitas('');
    return citaCreada;
  };

  const handleCerrarSesion = () => {
    localStorage.removeItem('cloudbarber_token');
    localStorage.removeItem('cloudbarber_admin');
    setPaginaActual('panel');
    setSesionActiva(false);
    setCitasCargadas(false);
    setCitas([]);
    setErrorCitas('');
    setSolicitudCita((solicitud) => ({ id: null, token: solicitud.token + 1 }));
  };

  const irACitas = (citaId?: string) => {
    if (citaId) {
      const cita = citas.find((item) => item.id === citaId);
      if (cita) setFechaFiltroCitas(convertirFechaCitaAISO(cita.fecha));
    }
    setPaginaActual('citas');
    setSolicitudCita((solicitud) => ({ id: citaId ?? null, token: solicitud.token + 1 }));
  };

  const irASeccion = (seccion: string) => {
    setPaginaActual(seccion);
    setSolicitudCita((solicitud) => ({ id: null, token: solicitud.token + 1 }));
  };

  if (verificandoSesion) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#161B2C] text-sm text-[#D9D9D9]/70">
        Verificando sesión...
      </div>
    );
  }

  if (!sesionActiva) {
    return <LoginAdmin onLoginExitoso={() => setSesionActiva(true)} />;
  }

  return (
    <div className="flex min-h-screen flex-col bg-[radial-gradient(ellipse_at_80%_0%,rgba(39,47,74,0.32),transparent_48%),#161B2C] font-sans text-[#D9D9D9] lg:flex-row">
      <BarraLateral paginaActual={paginaActual} setPaginaActual={irASeccion} />

      <div className="flex min-w-0 flex-1 flex-col">
        <Encabezado
          citas={citas}
          onIrACitas={irACitas}
          onIrASeccion={irASeccion}
          onCerrarSesion={handleCerrarSesion}
        />

        <main className="min-w-0 flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          {errorCitas && (
            <p role="alert" className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
              {errorCitas}
            </p>
          )}
          {cargandoCitas ? (
            <p className="text-sm text-[#D9D9D9]/65">Cargando citas guardadas...</p>
          ) : (
            <>
              {paginaActual === 'panel' && (
                <Panel citas={citas} irACitas={() => irACitas()} />
              )}
              {paginaActual === 'citas' && (
                <Citas
                  key={solicitudCita.token}
                  citas={citas}
                  filtroFecha={fechaFiltroCitas}
                  onCambiarFiltroFecha={setFechaFiltroCitas}
                  onActualizarCita={handleActualizarCita}
                  onCrearCita={handleCrearCita}
                  citaIdInicial={solicitudCita.id}
                />
              )}
              {paginaActual === 'barberos' && <Barberos />}
              {paginaActual === 'servicios' && <Servicios />}
              {paginaActual === 'paquetes' && <Paquetes />}
            </>
          )}
        </main>
      </div>
    </div>
  );
}

export default App;