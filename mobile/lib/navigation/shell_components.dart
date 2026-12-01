part of 'app_shell.dart';

extension ShellComponents on _CloudBarberHomeState {
  Widget header() => Container(
    padding: const EdgeInsets.fromLTRB(24, 22, 24, 22),
    decoration: const BoxDecoration(
      border: Border(bottom: BorderSide(color: Color(0xff272727))),
    ),
    child: page == 1
        ? Row(
            children: [
              IconButton.outlined(
                onPressed: () => update(() {
                  if (step > 0) {
                    step--;
                  } else {
                    page = 0;
                  }
                }),
                icon: const Icon(Icons.arrow_back, size: 19),
              ),
              Expanded(
                child: Column(
                  children: [
                    text(
                      [
                        'Elige tu servicio',
                        'Selecciona tu barbero',
                        'Completa tu reserva',
                      ][step],
                      16,
                    ),
                    const SizedBox(height: 7),
                    muted('Paso ${step + 1} de 3'),
                  ],
                ),
              ),
              const SizedBox(width: 44),
            ],
          )
        : Row(
            children: [
              if (page == 0 || page == 3) ...[
                const CircleAvatar(
                  radius: 18,
                  backgroundColor: Color(0xff222222),
                  child: Icon(
                    Icons.content_cut,
                    color: Colors.white,
                    size: 20,
                  ),
                ),
                const SizedBox(width: 12),
                const Text(
                  'CLOUDBARBER',
                  style: TextStyle(
                    fontSize: 15,
                    fontWeight: FontWeight.w800,
                    letterSpacing: 1.2,
                  ),
                ),
              ] else
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      muted('TU HISTORIAL'),
                      const SizedBox(height: 6),
                      text('Mis citas', 26),
                    ],
                  ),
                ),

              if (page == 0 || page == 3) const Spacer(),

              IconButton.outlined(
                tooltip: page == 0 ? 'Menú' : 'Reservar cita',
                onPressed: () {
                  if (page == 2) {
                    reserve();
                  } else {
                    showModalBottomSheet<void>(
                      context: context,
                      builder: (_) => SafeArea(
                        child: Column(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            ListTile(
                              title: const Text('Barberos'),
                              leading: const Icon(Icons.people_outline),
                              onTap: () {
                                Navigator.pop(context);
                                update(() => page = 3);
                                cargarBarberos();
                              },
                            ),
                            ListTile(
                              title: const Text('Cerrar sesión'),
                              subtitle: Text(widget.phone),
                              leading: const Icon(Icons.logout),
                              onTap: () {
                                Navigator.pop(context);
                                Navigator.of(context).pop();
                              },
                            ),
                            ListTile(
                              title: const Text('Inicio'),
                              leading: const Icon(Icons.home_outlined),
                              onTap: () {
                                Navigator.pop(context);
                                update(() => page = 0);
                                cargarCatalogo();
                              },
                            ),
                            ListTile(
                              title: const Text('Reservar'),
                              leading: const Icon(Icons.calendar_month),
                              onTap: () {
                                Navigator.pop(context);
                                reserve();
                              },
                            ),
                            ListTile(
                              title: const Text('Mis citas'),
                              leading: const Icon(Icons.schedule),
                              onTap: () {
                                Navigator.pop(context);
                                update(() => page = 2);
                              },
                            ),
                          ],
                        ),
                      ),
                    );
                  }
                },
                icon: Icon(
                  page == 2 ? Icons.calendar_month : Icons.menu,
                  size: 21,
                ),
              ),
            ],
          ),
  );

  Widget navigation() => Container(
    decoration: const BoxDecoration(
      border: Border(top: BorderSide(color: Color(0xff292929))),
    ),
    padding: const EdgeInsets.symmetric(vertical: 10),
    child: Row(
      children: List.generate(4, (index) {
        final i = [0, 3, 1, 2][index];

        return Expanded(
          child: InkWell(
            onTap: () {
              if (i == 1) {
                reserve();
              } else {
                update(() {
                  page = i;
                  history = false;
                });

                if (i == 0) {
                  cargarCatalogo();
                }

                if (i == 3) {
                  cargarBarberos();
                }
              }
            },
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                Container(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 15,
                    vertical: 6,
                  ),
                  decoration: BoxDecoration(
                    color: page == i
                        ? const Color(0xff2b2b2b)
                        : Colors.transparent,
                    borderRadius: BorderRadius.circular(24),
                  ),
                  child: Icon(
                    [
                      Icons.home_outlined,
                      Icons.calendar_month_outlined,
                      Icons.schedule,
                      Icons.people_outline,
                    ][i],
                    color: page == i ? Colors.white : Colors.grey,
                  ),
                ),
                const SizedBox(height: 4),
                text(
                  ['Inicio', 'Reservar', 'Mis citas', 'Barberos'][i],
                  11,
                  page == i ? Colors.white : Colors.grey,
                ),
              ],
            ),
          ),
        );
      }),
    ),
  );

  Widget footer() => Container(
    padding: const EdgeInsets.all(24),
    decoration: const BoxDecoration(
      border: Border(top: BorderSide(color: Color(0xff292929))),
    ),
    child: Column(
      children: [
        if (step == 2) ...[
          muted('Al confirmar aceptas nuestra política de cancelación.'),
          const SizedBox(height: 12),
        ],

        button(
          step == 2 ? 'Confirmar cita' : 'Siguiente',
          () {
            // Validar el servicio.
            if (step == 0 &&
                (cargandoCatalogo ||
                    errorCatalogo != null ||
                    selected.id == null)) {
              ScaffoldMessenger.of(context).showSnackBar(
                const SnackBar(
                  content: Text('Selecciona un servicio disponible'),
                ),
              );
              return;
            }

            // Validar el barbero.
            if (step >= 1 &&
                (cargandoBarberos ||
                    errorBarberos != null ||
                    barberosApi.isEmpty ||
                    barber < 0 ||
                    barber >= barberosApi.length)) {
              ScaffoldMessenger.of(context).showSnackBar(
                const SnackBar(
                  content: Text('Selecciona un barbero disponible'),
                ),
              );
              return;
            }

            // Avanzar al siguiente paso.
            if (step < 2) {
              if (step == 0) {
                cargarBarberos();
              }

              update(() => step++);
              return;
            }

            // Validar el formulario de reserva.
            if (formKey.currentState?.validate() != true) {
              return;
            }

            if (date == null || time == null) {
              ScaffoldMessenger.of(context).showSnackBar(
                const SnackBar(
                  content: Text(
                    'Elige una fecha y un horario para continuar.',
                  ),
                ),
              );
              return;
            }

            final duplicate = appointments.any(
              (a) =>
                  a.barber == barberosApi[barber].name &&
                  a.date == date &&
                  a.time == time,
            );

            if (duplicate) {
              ScaffoldMessenger.of(context).showSnackBar(
                const SnackBar(
                  content: Text(
                    'Este horario ya está reservado. Elige otro.',
                  ),
                ),
              );
              return;
            }

            update(() {
              latest = Appointment(
                selected,
                barberosApi[barber].name,
                date!,
                time!,
                name.text.trim(),
                'BRB-${DateTime.now().millisecondsSinceEpoch.toString().substring(7)}',
              );

              appointments.add(latest!);
              confirmed = true;
            });
          },
          step == 2 ? Icons.check : Icons.chevron_right,
        ),
      ],
    ),
  );
}