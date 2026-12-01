part of '../navigation/app_shell.dart';

extension BarberSelectionView on _CloudBarberHomeState {
  Widget barberSelection() => ListView(
    padding: const EdgeInsets.all(24),
    children: [
      section('Elige quién hará tu corte'),

      TextButton.icon(
        onPressed: cargandoBarberos ? null : cargarBarberos,
        icon: const Icon(Icons.refresh),
        label: const Text('Actualizar barberos'),
      ),

      if (cargandoBarberos)
        const Center(child: CircularProgressIndicator()),

      if (errorBarberos != null)
        muted(errorBarberos!),

      if (barberosApi.isEmpty && !cargandoBarberos)
        muted('No hay barberos disponibles'),

      ...List.generate(
        barberosApi.length,
        (i) {
          final b = barberosApi[i];

          return Padding(
            padding: const EdgeInsets.only(bottom: 10),
            child: InkWell(
              onTap: () => update(() => barber = i),
              child: panel(
                Row(
                  children: [
                    CircleAvatar(
                      radius: 27,
                      foregroundImage: b.photo.isNotEmpty
                          ? NetworkImage(
                              ApiService.imagenUrl(b.photo),
                            )
                          : null,
                      child: const Icon(Icons.person),
                    ),
                    const SizedBox(width: 14),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          text(b.name, 15),
                          const SizedBox(height: 5),
                          muted(b.role),
                        ],
                      ),
                    ),
                    Icon(
                      barber == i
                          ? Icons.check_circle
                          : Icons.circle_outlined,
                      size: 21,
                      color: barber == i
                          ? Colors.white
                          : Colors.grey,
                    ),
                  ],
                ),
                active: barber == i,
              ),
            ),
          );
        },
      ),
    ],
  );
}