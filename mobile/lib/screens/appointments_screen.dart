part of '../navigation/app_shell.dart';

extension AppointmentsView on _CloudBarberHomeState {
  Widget myAppointments() => ListView(
    padding: const EdgeInsets.all(24),
    children: [
      if (widget.token == null)
        const Center(child: Text('Inicia sesión para consultar tus citas'))
      else ...[
        SegmentedButton<bool>(
          segments: [
            ButtonSegment(
              value: false,
              label: Text('Próximas ${citasProximas.length}'),
            ),
            ButtonSegment(
              value: true,
              label: Text('Historial ${citasHistorial.length}'),
            ),
          ],
          selected: {history},
          onSelectionChanged: (v) {
            update(() => history = v.first);
            cargarMisCitas();
          },
        ),

        TextButton.icon(
          onPressed: cargandoCitas ? null : cargarMisCitas,
          icon: const Icon(Icons.refresh),
          label: const Text('Actualizar citas'),
        ),

        if (cargandoCitas) const Center(child: CircularProgressIndicator()),

        if (errorCitas != null) muted(errorCitas!),

        section(history ? 'Citas anteriores' : 'Próximas citas'),

        if ((history ? citasHistorial : citasProximas).isEmpty &&
            !cargandoCitas &&
            errorCitas == null)
          panel(
            Column(
              children: [
                const Icon(
                  Icons.calendar_today_outlined,
                  size: 36,
                  color: Colors.grey,
                ),
                const SizedBox(height: 16),
                text('No tienes citas', 16),
                const SizedBox(height: 15),
                button('Reservar una cita', () => reserve()),
              ],
            ),
          ),

        for (final a in history ? citasHistorial : citasProximas)
          Padding(
            padding: const EdgeInsets.only(bottom: 18),
            child: Column(
              children: [
                panel(
                  Row(
                    children: [
                      Column(
                        children: [
                          muted(months[a.date.month - 1]),
                          text('${a.date.day}', 30),
                        ],
                      ),
                      const SizedBox(width: 18),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            text(
                              a.estado.toUpperCase(),
                              10,
                              a.estado == 'Cancelada'
                                  ? Colors.redAccent
                                  : a.estado == 'Pendiente'
                                  ? Colors.orangeAccent
                                  : Colors.greenAccent,
                            ),
                            const SizedBox(height: 8),
                            text(a.service.name, 16),
                            const SizedBox(height: 7),
                            muted('con ${a.barber}'),
                            const SizedBox(height: 8),
                            muted('${a.time} · ${a.service.minutes} min'),
                          ],
                        ),
                      ),
                      text('\$${a.service.price}', 14),
                    ],
                  ),
                ),

                const SizedBox(height: 8),

                SizedBox(
                  width: double.infinity,
                  child: OutlinedButton(
                    onPressed: () => showDialog<void>(
                      context: context,
                      builder: (context) => AlertDialog(
                        title: Text(a.service.name),
                        content: Text(
                          '${a.name}\n'
                          '${a.barber}\n'
                          '${a.date.day}/${a.date.month}/${a.date.year}\n'
                          '${a.time}\n'
                          'Estado: ${a.estado}\n'
                          'Total: \$${a.service.price} MXN\n'
                          'Reserva: ${a.code}',
                        ),
                        actions: [
                          TextButton(
                            onPressed: () => Navigator.pop(context),
                            child: const Text('Cerrar'),
                          ),
                        ],
                      ),
                    ),
                    child: const Text('Ver detalles'),
                  ),
                ),
                if (!history)
                  SizedBox(
                    width: double.infinity,
                    child: OutlinedButton.icon(
                      onPressed: () => cancelarReserva(a),
                      icon: const Icon(Icons.cancel_outlined),
                      label: const Text('Cancelar cita'),
                      style: OutlinedButton.styleFrom(
                        foregroundColor: Colors.redAccent,
                        side: const BorderSide(color: Colors.redAccent),
                      ),
                    ),
                  ),
              ],
            ),
          ),
      ],
    ],
  );
  Future<void> cancelarReserva(Appointment a) async {
    if (widget.token == null) return;

    final aceptar = await showDialog<bool>(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('¿Cancelar cita?'),
        content: const Text('Se liberará tu horario reservado.'),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context, false),
            child: const Text('Conservar cita'),
          ),
          TextButton(
            onPressed: () => Navigator.pop(context, true),
            child: const Text('Cancelar cita'),
          ),
        ],
      ),
    );

    if (aceptar != true || !mounted) return;

    try {
      await apiService.cancelarCita(widget.token!, a.code);

      if (!mounted) return;

      await cargarMisCitas();

      if (!mounted) return;

      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Cita cancelada correctamente')),
      );
    } catch (error) {
      if (!mounted) return;

      ScaffoldMessenger.of(context)
          .showSnackBar(SnackBar(content: Text(error.toString())));
    }
  }
}
