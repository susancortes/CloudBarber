part of '../navigation/app_shell.dart';

extension ServiceSelectionView on _CloudBarberHomeState {
  Widget serviceSelection() => ListView(
    padding: const EdgeInsets.all(24),
    children: [
      TextButton.icon(
        onPressed: cargandoCatalogo ? null : cargarCatalogo,
        icon: const Icon(Icons.refresh),
        label: const Text('Actualizar catálogo'),
      ),

      estadoCatalogo(),

      section('Paquetes recomendados'),

      if (paquetesApi.isEmpty && !cargandoCatalogo)
        muted('No hay paquetes disponibles'),

      if (paquetesApi.isNotEmpty)
        SizedBox(
          height: 190,
          child: ListView.separated(
            scrollDirection: Axis.horizontal,
            itemCount: paquetesApi.length,
            separatorBuilder: (_, index) =>
                const SizedBox(width: 12),
            itemBuilder: (_, i) {
              final s = paquetesApi[i];

              return SizedBox(
                width: 265,
                child: InkWell(
                  onTap: () => update(() => selected = s),
                  child: panel(
                    Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Row(
                          children: [
                            iconBox(s.icon),
                            const Spacer(),
                          ],
                        ),
                        const Spacer(),
                        text(s.name, 18),
                        const SizedBox(height: 6),
                        muted(s.detail),
                        const Spacer(),
                        Row(
                          children: [
                            text('\$${s.price}', 22),
                            const SizedBox(width: 4),
                            muted('MXN'),
                            const Spacer(),
                            text(
                              selected == s ? 'Elegido ✓' : 'Elegir',
                              12,
                            ),
                          ],
                        ),
                      ],
                    ),
                    active: selected == s,
                  ),
                ),
              );
            },
          ),
        ),

      const SizedBox(height: 24),

      section('Servicios individuales'),

      if (serviciosApi.isEmpty && !cargandoCatalogo)
        muted('No hay servicios disponibles'),

      ...serviciosApi.map(
        (s) => Padding(
          padding: const EdgeInsets.only(bottom: 9),
          child: InkWell(
            onTap: () => update(() => selected = s),
            child: panel(
              Row(
                children: [
                  Icon(
                    selected == s
                        ? Icons.radio_button_checked
                        : Icons.radio_button_off,
                    size: 20,
                    color: selected == s
                        ? Colors.white
                        : Colors.grey,
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        text(s.name, 14),
                        const SizedBox(height: 5),
                        muted('${s.minutes} min · \$${s.price}'),
                      ],
                    ),
                  ),
                ],
              ),
              active: selected == s,
            ),
          ),
        ),
      ),
    ],
  );
}