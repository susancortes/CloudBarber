part of '../navigation/app_shell.dart';

extension BarbersGallery on _CloudBarberHomeState {

  Widget _barberPhoto(
    String ruta, {
    double? width,
    double? height,
  }) {
    final url = ApiService.imagenUrl(ruta);

    Widget placeholder() => Container(
      width: width,
      height: height,
      color: AppColors.navy,
      child: const Center(
        child: Icon(Icons.person, size: 35),
      ),
    );

    return ClipRRect(
      borderRadius: BorderRadius.circular(12),
      child: url.isEmpty
          ? placeholder()
          : Image.network(
              url,
              width: width,
              height: height,
              fit: BoxFit.cover,
              errorBuilder: (_, error, stackTrace) =>
                  placeholder(),
            ),
    );
  }

  Widget _comparisonPhoto(String ruta, String label) =>
      Expanded(
        child: ClipRRect(
          borderRadius: BorderRadius.circular(10),
          child: Stack(
            children: [
              AspectRatio(
                aspectRatio: 0.85,
                child: _barberPhoto(ruta),
              ),
              Positioned(
                left: 0,
                right: 0,
                bottom: 0,
                child: Container(
                  color: AppColors.navy.withValues(alpha: .85),
                  padding: const EdgeInsets.all(5),
                  child: Text(
                    label,
                    textAlign: TextAlign.center,
                    style: const TextStyle(fontSize: 11),
                  ),
                ),
              ),
            ],
          ),
        ),
      );

  Widget _portfolio(Barber b) => Container(
    padding: const EdgeInsets.all(12),
    decoration: BoxDecoration(
      color: AppColors.navy,
      borderRadius: BorderRadius.circular(15),
      border: Border.all(
        color: AppColors.lightGray.withValues(alpha: .12),
      ),
    ),
    child: Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        text('Portafolio de trabajos', 14),

        const SizedBox(height: 12),

        if (b.cuts.isEmpty)
          muted('Todavía no hay cortes publicados'),

        for (final corte in b.cuts) ...[
          text(corte.title, 15),

          const SizedBox(height: 8),

          Row(
            children: [
              _comparisonPhoto(corte.before, 'Antes'),
              const SizedBox(width: 8),
              _comparisonPhoto(corte.after, 'Después'),
            ],
          ),

          const SizedBox(height: 8),

          muted(corte.description),

          const SizedBox(height: 16),
        ],
      ],
    ),
  );

  Widget _barberCard(int i) {
    final b = barberosApi[i];
    final expanded = expandedBarber == i;

    return Container(
      margin: const EdgeInsets.only(bottom: 12),
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: AppColors.slate,
        borderRadius: BorderRadius.circular(21),
        border: Border.all(
          color: AppColors.lightGray.withValues(alpha: .12),
        ),
      ),
      child: Column(
        children: [
          InkWell(
            onTap: () => update(
              () => expandedBarber = expanded ? -1 : i,
            ),
            child: Row(
              children: [
                _barberPhoto(
                  b.photo,
                  width: 90,
                  height: 90,
                ),

                const SizedBox(width: 15),

                Expanded(
                  child: Column(
                    crossAxisAlignment:
                        CrossAxisAlignment.start,
                    children: [
                      text(b.name, 16),

                      const SizedBox(height: 8),

                      Container(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 10,
                          vertical: 5,
                        ),
                        decoration: BoxDecoration(
                          color: AppColors.navy,
                          borderRadius:
                              BorderRadius.circular(20),
                        ),
                        child: Text(
                          b.role,
                          style: const TextStyle(
                            color: AppColors.lightGray,
                            fontSize: 11,
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                      ),

                      const SizedBox(height: 8),

                      muted('${b.cuts.length} trabajos'),
                    ],
                  ),
                ),

                Icon(
                  expanded
                      ? Icons.expand_less
                      : Icons.chevron_right,
                ),
              ],
            ),
          ),

          if (expanded) ...[
            const SizedBox(height: 12),

            _portfolio(b),

            const SizedBox(height: 12),

            SizedBox(
              width: double.infinity,
              child: OutlinedButton.icon(
                style: OutlinedButton.styleFrom(
                  foregroundColor: AppColors.lightGray,
                  side: BorderSide(
                    color: AppColors.lightGray
                        .withValues(alpha: .4),
                  ),
                ),
                onPressed: () {
                  reserve();
                  update(() => barber = i);
                },
                icon: const Icon(Icons.calendar_month),
                label: const Text(
                  'Reservar con este barbero',
                ),
              ),
            ),
          ],
        ],
      ),
    );
  }

  Widget barbersGallery() => ListView(
    padding: const EdgeInsets.all(20),
    children: [
      panel(
        Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            muted('NUESTROS BARBEROS'),

            const SizedBox(height: 12),

            text(
              'Conoce a nuestro equipo de expertos',
              28,
            ),

            const SizedBox(height: 12),

            muted(
              'Encuentra el barbero perfecto para tu estilo.',
            ),
          ],
        ),
      ),

      TextButton.icon(
        style: TextButton.styleFrom(
          foregroundColor: AppColors.lightGray,
        ),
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

      for (var i = 0; i < barberosApi.length; i++)
        _barberCard(i),
    ],
  );
}