part of '../navigation/app_shell.dart';

extension AppointmentsView on _CloudBarberHomeState {
  Widget myAppointments() => ListView(
    padding: const EdgeInsets.all(24),
    children: [
      SegmentedButton<bool>(
        segments: [
          ButtonSegment(
            value: false,
            label: Text('Próximas  ${appointments.length}'),
          ),
          const ButtonSegment(value: true, label: Text('Historial  3')),
        ],
        selected: {history},
        onSelectionChanged: (v) => update(() => history = v.first),
      ),
      const SizedBox(height: 26),
      section(history ? 'Citas anteriores' : 'Próximas citas'),
      if (history) ...historyCards(),
      if (!history && appointments.isEmpty)
        panel(
          Column(
            children: [
              const Icon(
                Icons.calendar_today_outlined,
                size: 36,
                color: Colors.grey,
              ),
              const SizedBox(height: 16),
              text('Tu próximo cambio empieza aquí', 16),
              const SizedBox(height: 8),
              muted('Aún no tienes citas reservadas.'),
              const SizedBox(height: 20),
              button('Reservar una cita', () => reserve()),
            ],
          ),
        ),
      if (!history)
        ...appointments.map(
          (a) => Padding(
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
                      const SizedBox(width: 22),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            text('CONFIRMADA', 9, Colors.grey),
                            const SizedBox(height: 10),
                            text(a.service.name, 16),
                            const SizedBox(height: 7),
                            muted('con ${a.barber}'),
                            const SizedBox(height: 12),
                            muted('◷ ${a.time}   ${a.service.minutes} min'),
                          ],
                        ),
                      ),
                      text('\$${a.service.price}', 14),
                    ],
                  ),
                ),
                const SizedBox(height: 8),
                Row(
                  children: [
                    Expanded(
                      child: OutlinedButton(
                        onPressed: () => showDialog<void>(
                          context: context,
                          builder: (context) => AlertDialog(
                            title: Text(a.service.name),
                            content: Text(
                              '${a.name}\n${a.barber}\n${a.date.day}/${a.date.month}/${a.date.year} · ${a.time}\n${a.service.minutes} min · \$${a.service.price} MXN\nReserva ${a.code}',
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
                    const SizedBox(width: 10),
                    Expanded(
                      child: OutlinedButton(
                        onPressed: () => cancel(a),
                        child: const Text('Cancelar'),
                      ),
                    ),
                  ],
                ),
              ],
            ),
          ),
        ),
      const SizedBox(height: 10),
      InkWell(
        onTap: () => reserve(),
        child: panel(
          Row(
            children: [
              iconBox(Icons.calendar_month_outlined),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    text('¿Otro cambio de look?', 13),
                    const SizedBox(height: 5),
                    muted('Agenda una nueva cita cuando quieras.'),
                  ],
                ),
              ),
              const Icon(Icons.chevron_right),
            ],
          ),
        ),
      ),
    ],
  );

  Future<void> cancel(Appointment a) async {
    final yes = await showDialog<bool>(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('¿Cancelar tu cita?'),
        content: const Text(
          'Se liberará el horario reservado. Podrás agendar de nuevo cuando quieras.',
        ),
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
    if (yes == true) update(() => appointments.remove(a));
  }
}
