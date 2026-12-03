import 'dart:async';

import 'package:cloudbarber/theme/app_theme.dart';
import 'package:flutter/material.dart';

import '../services/api_service.dart';
import '../models/service.dart';
import '../models/barber.dart';
import '../models/appointment.dart';
import '../data/demo_catalog.dart';
import '../widgets/ui_components.dart';
part '../screens/home_screen.dart';
part '../screens/service_selection_screen.dart';
part '../screens/barber_selection_screen.dart';
part '../screens/booking_details_screen.dart';
part '../screens/confirmation_screen.dart';
part '../screens/appointments_screen.dart';
part '../screens/history_screen.dart';
part '../screens/barbers_screen.dart';
part 'shell_components.dart';

class CloudBarberHome extends StatefulWidget {
  const CloudBarberHome({
    super.key,
    required this.phone,
    this.customerName = '',
    this.token,
    this.initialPage = 0,
  });
  final String phone;
  final String customerName;
  final int initialPage;
  final String? token;
  @override
  State<CloudBarberHome> createState() => _CloudBarberHomeState();
}

class _CloudBarberHomeState extends State<CloudBarberHome> {
  int page = 0, step = 0, barber = 0;
  int expandedBarber = 0;
  bool history = false, confirmed = false;
  bool guardandoCita = false;
  bool cargandoCitas = false;
  String? errorCitas;
  Service selected = const Service(
    'Selecciona un servicio',
    '',
    0,
    0,
    Icons.content_cut,
  );
  Service? servicioExpandido;

  DateTime? date;
  String? time;

  final name = TextEditingController();
  final formKey = GlobalKey<FormState>();
  final List<Appointment> appointments = [];

  Appointment? latest;
  Timer? temporizadorEstadoCita;
  DateTime? inicioEsperaConfirmacion;
  bool esperaMaximaAlcanzada = false;
  bool consultandoEstadoCita = false;
  String? errorSeguimientoCita;

  final ApiService apiService = ApiService();

  List<Service> serviciosApi = [];
  List<Service> paquetesApi = [];
  List<Barber> barberosApi = [];
  List<Appointment> get citasProximas => appointments
      .where((a) => a.estado == 'Confirmada' || a.estado == 'Pendiente')
      .toList();

  List<Appointment> get citasHistorial => appointments
      .where((a) => a.estado == 'Realizada' || a.estado == 'Cancelada')
      .toList();
  bool cargandoBarberos = false;
  String? errorBarberos;
  bool cargandoCatalogo = false;
  String? errorCatalogo;

  List<String> horariosApi = [];

  bool cargandoHorarios = false;
  String? errorHorarios;
  int consultaHorarios = 0;
  @override
  void initState() {
    super.initState();
    page = widget.initialPage;
    name.text = widget.customerName;
    cargarCatalogo();
    cargarBarberos();
    cargarMisCitas();
  }

  Future<void> solicitarSesion() async {
    final aceptar = await showDialog<bool>(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Inicia sesión'),
        content: const Text(
          'Para reservar una cita necesitas iniciar sesión '
          'o crear una cuenta en CloudBarber.',
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context, false),
            child: const Text('Ahora no'),
          ),
          FilledButton(
            onPressed: () => Navigator.pop(context, true),
            child: const Text('Ingresar'),
          ),
        ],
      ),
    );

    if (aceptar == true && mounted) {
      Navigator.of(context).pop();
    }
  }

  Future<void> cargarMisCitas() async {
    if (widget.token == null || cargandoCitas) return;

    setState(() {
      cargandoCitas = true;
      errorCitas = null;
    });

    try {
      final datos = await apiService.obtenerMisCitas(widget.token!);

      if (!mounted) return;

      setState(() {
        appointments.clear();
        appointments.addAll(datos);
      });
    } catch (error) {
      if (!mounted) return;

      setState(() {
        errorCitas = 'No se pudieron cargar tus citas';
      });
    } finally {
      if (mounted) {
        setState(() {
          cargandoCitas = false;
        });
      }
    }
  }

  Future<void> cargarBarberos() async {
    if (cargandoBarberos) return;

    setState(() {
      cargandoBarberos = true;
      errorBarberos = null;
    });

    try {
      final datos = await apiService.obtenerBarberos();

      if (!mounted) return;

      setState(() {
        final idAnterior = barber >= 0 && barber < barberosApi.length
            ? barberosApi[barber].id
            : null;

        barberosApi = datos;

        final indice = datos.indexWhere((b) => b.id == idAnterior);

        barber = indice >= 0 ? indice : 0;
        expandedBarber = datos.isEmpty ? -1 : 0;
      });
    } catch (error) {
      if (!mounted) return;

      setState(() {
        errorBarberos = 'No se pudieron cargar los barberos';
      });
    } finally {
      if (mounted) {
        setState(() {
          cargandoBarberos = false;
        });
      }
    }
  }

  Future<void> confirmarReserva() async {
    if (guardandoCita) return;

    final servicio = selected;
    final barbero = barberosApi[barber];
    final fecha = date!;
    final hora = time!;
    final cliente = name.text.trim();

    setState(() {
      guardandoCita = true;
    });

    try {
      final respuesta = await apiService.reservarCita(
        cliente: cliente,
        contacto: widget.phone,
        fecha: fecha,
        hora: hora,
        barberoId: barbero.id,
        servicio: servicio,
        token: widget.token,
      );

      if (!mounted) return;

      setState(() {
        latest = Appointment(
          servicio,
          barbero.name,
          fecha,
          hora,
          cliente,
          respuesta['id'].toString(),
          estado: respuesta['estado'] as String? ?? 'Pendiente',
        );

        appointments.add(latest!);
        confirmed = true;
      });
      iniciarSeguimientoConfirmacion();
    } catch (error) {
      if (!mounted) return;

      ScaffoldMessenger.of(context)
          .showSnackBar(SnackBar(content: Text(error.toString())));

      await cargarHorarios();
    } finally {
      if (mounted) {
        setState(() {
          guardandoCita = false;
        });
      }
    }
  }

  void iniciarSeguimientoConfirmacion() {
    temporizadorEstadoCita?.cancel();
    inicioEsperaConfirmacion = DateTime.now();
    esperaMaximaAlcanzada = false;
    temporizadorEstadoCita = Timer.periodic(const Duration(seconds: 5), (_) {
      if (latest == null ||
          latest!.estado != 'Pendiente' ||
          consultandoEstadoCita) {
        return;
      }

      if (DateTime.now().difference(inicioEsperaConfirmacion!) >=
          const Duration(minutes: 10)) {
        temporizadorEstadoCita?.cancel();
        if (mounted) {
          setState(() {
            esperaMaximaAlcanzada = true;
          });
        }
        return;
      }

      unawaited(consultarEstadoCita());
    });
  }

  Future<void> consultarEstadoCita() async {
    final cita = latest;
    final token = widget.token;
    if (cita == null || token == null || consultandoEstadoCita) return;

    consultandoEstadoCita = true;
    try {
      final estado = await apiService.obtenerEstadoCita(token, cita.code);
      if (!mounted) return;
      if (estado == cita.estado) {
        if (errorSeguimientoCita != null) {
          setState(() {
            errorSeguimientoCita = null;
          });
        }
        return;
      }

      final actualizada = Appointment(
        cita.service,
        cita.barber,
        cita.date,
        cita.time,
        cita.name,
        cita.code,
        estado: estado,
      );
      setState(() {
        latest = actualizada;
        final indice = appointments.indexWhere((a) => a.code == cita.code);
        if (indice >= 0) appointments[indice] = actualizada;
        errorSeguimientoCita = null;
      });

      if (estado != 'Pendiente') {
        temporizadorEstadoCita?.cancel();
      }
      if (estado == 'Confirmada') {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('¡El administrador confirmó tu cita!')),
        );
      } else if (estado == 'Cancelada') {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('El administrador canceló tu cita.')),
        );
      }
    } catch (error) {
      if (mounted) {
        setState(() {
          errorSeguimientoCita = error.toString();
        });
      }
    } finally {
      consultandoEstadoCita = false;
    }
  }

  Future<void> cargarHorarios() async {
    if (date == null ||
        selected.id == null ||
        barber < 0 ||
        barber >= barberosApi.length) {
      return;
    }

    final consulta = ++consultaHorarios;

    setState(() {
      cargandoHorarios = true;
      horariosApi = [];
      time = null;
      errorHorarios = null;
    });

    try {
      final datos = await apiService.obtenerHorarios(
        fecha: date!,
        barberoId: barberosApi[barber].id,
        servicio: selected,
      );

      if (!mounted || consulta != consultaHorarios) return;

      setState(() {
        horariosApi = datos;
      });
    } catch (error) {
      if (!mounted || consulta != consultaHorarios) return;

      setState(() {
        errorHorarios = 'No se pudieron cargar los horarios';
      });
    } finally {
      if (mounted && consulta == consultaHorarios) {
        setState(() {
          cargandoHorarios = false;
        });
      }
    }
  }

  Future<void> cargarCatalogo() async {
    if (cargandoCatalogo) return;

    setState(() {
      cargandoCatalogo = true;
      errorCatalogo = null;
    });

    try {
      final resultados = await Future.wait([
        apiService.obtenerServicios(),
        apiService.obtenerPaquetes(),
      ]);

      if (!mounted) return;

      setState(() {
        serviciosApi = resultados[0];
        paquetesApi = resultados[1];

        final catalogo = [...serviciosApi, ...paquetesApi];

        selected = catalogo.firstWhere(
          (s) => s.id == selected.id && s.isPackage == selected.isPackage,
          orElse: () => catalogo.isNotEmpty
              ? catalogo.first
              : const Service(
                  'Sin servicios disponibles',
                  '',
                  0,
                  0,
                  Icons.content_cut,
                ),
        );
      });
    } catch (error) {
      if (!mounted) return;

      setState(() {
        errorCatalogo = 'No se pudo cargar el catálogo';
      });
    } finally {
      if (mounted) {
        setState(() {
          cargandoCatalogo = false;
        });
      }
    }
  }

  @override
  void dispose() {
    temporizadorEstadoCita?.cancel();
    name.dispose();
    super.dispose();
  }

  void reiniciarHorarios() {
    consultaHorarios++;
    date = null;
    time = null;
    horariosApi = [];
    cargandoHorarios = false;
    errorHorarios = null;
  }

  void reserve([Service? service]) {
    if (widget.token == null) {
      solicitarSesion();
      return;
    }

    setState(() {
      selected = service ?? selected;
      page = 1;
      step = 0;
      confirmed = false;
      reiniciarHorarios();
    });

    cargarCatalogo();
  }

  void update(VoidCallback action) => setState(action);

  @override
  Widget build(BuildContext context) => Scaffold(
    body: Center(
      child: Container(
        constraints: const BoxConstraints(maxWidth: 460),
        decoration: const BoxDecoration(
          border: Border.symmetric(
            vertical: BorderSide(color: Color(0xff242424)),
          ),
        ),
        child: SafeArea(
          child: Column(
            children: [
              if (!confirmed) header(),
              Expanded(
                child: confirmed
                    ? confirmation()
                    : page == 0
                    ? home()
                    : page == 2
                    ? myAppointments()
                    : page == 3
                    ? barbersGallery()
                    : booking(),
              ),
              if (!confirmed && page != 1) navigation(),
              if (!confirmed && page == 1) footer(),
            ],
          ),
        ),
      ),
    ),
  );

  Widget booking() => switch (step) {
    0 => serviceSelection(),
    1 => barberSelection(),
    _ => bookingDetails(),
  };
  Widget estadoCatalogo() {
    if (cargandoCatalogo) {
      return const Center(child: CircularProgressIndicator());
    }

    if (errorCatalogo != null) {
      return Text(errorCatalogo!);
    }

    if (serviciosApi.isEmpty && paquetesApi.isEmpty) {
      return const Text('No hay servicios disponibles');
    }

    return const SizedBox.shrink();
  }
}
