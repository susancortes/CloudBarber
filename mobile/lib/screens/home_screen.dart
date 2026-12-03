// lib/screens/home_screen.dart
part of '../navigation/app_shell.dart';

extension HomeView on _CloudBarberHomeState {
  Widget home() => ListView(
    padding: const EdgeInsets.all(24),
    children: [
      Container(
        clipBehavior: Clip.antiAlias,
        decoration: BoxDecoration(
          borderRadius: BorderRadius.circular(24),
          border: Border.all(color: AppColors.softBlue.withValues(alpha: 0.35)),
          boxShadow: [
            BoxShadow(
              color: AppColors.softBlue.withValues(alpha: 0.10),
              blurRadius: 24,
              offset: const Offset(0, 8),
            ),
          ],
        ),
        child: Stack(
          children: [
            Positioned.fill(
              child: Image.asset(
                'lib/assets/images/barberia.png',
                fit: BoxFit.cover,
                errorBuilder: (_, error, stackTrace) =>
                    const ColoredBox(color: AppColors.slate),
              ),
            ),
            Positioned.fill(
              child: DecoratedBox(
                decoration: BoxDecoration(
                  gradient: LinearGradient(
                    begin: Alignment.centerLeft,
                    end: Alignment.bottomRight,
                    colors: [
                      AppColors.navy.withValues(alpha: 0.95),
                      AppColors.slate.withValues(alpha: 0.80),
                      AppColors.slate.withValues(alpha: 0.45),
                    ],
                  ),
                ),
              ),
            ),
            Positioned(
              right: -15,
              bottom: -15,
              child: Icon(
                Icons.content_cut,
                size: 125,
                color: AppColors.lightGray.withValues(alpha: 0.10),
              ),
            ),
            Padding(
              padding: const EdgeInsets.all(24),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Row(
                    children: [
                      Icon(
                        Icons.auto_awesome,
                        color: AppColors.softBlue,
                        size: 18,
                      ),
                      SizedBox(width: 8),
                      Expanded(
                        child: Text(
                          'TU ESTILO, A TU TIEMPO',
                          style: TextStyle(
                            color: AppColors.lightGray,
                            fontSize: 11,
                            fontWeight: FontWeight.w700,
                            letterSpacing: 1,
                          ),
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 30),
                  const Text.rich(
                    TextSpan(
                      children: [
                        TextSpan(text: 'Reserva tu próximo\ncorte. '),
                        TextSpan(
                          text: 'Rápido y sencillo.',
                          style: TextStyle(color: AppColors.softBlue),
                        ),
                      ],
                    ),
                    style: TextStyle(
                      color: AppColors.lightGray,
                      fontSize: 32,
                      height: 1.12,
                      fontWeight: FontWeight.w800,
                      letterSpacing: -1,
                    ),
                  ),
                  const SizedBox(height: 30),
                  SizedBox(
                    width: 190,
                    height: 54,
                    child: FilledButton(
                      onPressed: () => reserve(),
                      style: FilledButton.styleFrom(
                        backgroundColor: AppColors.softBlue,
                        foregroundColor: AppColors.navy,
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(16),
                        ),
                      ),
                      child: const Row(
                        mainAxisAlignment: MainAxisAlignment.center,
                        children: [
                          Text(
                            'Reservar',
                            style: TextStyle(
                              fontSize: 15,
                              fontWeight: FontWeight.w700,
                            ),
                          ),
                          SizedBox(width: 18),
                          Icon(Icons.arrow_forward, size: 20),
                        ],
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
      const SizedBox(height: 24),
      section(
        'Catálogo',
        TextButton.icon(
          onPressed: cargandoCatalogo ? null : cargarCatalogo,
          icon: const Icon(Icons.refresh, size: 18),
          label: const Text('Actualizar'),
          style: TextButton.styleFrom(foregroundColor: AppColors.softBlue),
        ),
      ),
      estadoCatalogo(),
      if (paquetesApi.isNotEmpty) ...[
        section('Paquetes'),
        ...paquetesApi.map(cartaCatalogoInicio),
      ],
      if (serviciosApi.isNotEmpty) ...[
        section('Servicios'),
        ...serviciosApi.map(cartaCatalogoInicio),
      ],
    ],
  );

  Widget cartaCatalogoInicio(Service service) {
    final expandido = identical(servicioExpandido, service);

    return Padding(
      padding: const EdgeInsets.only(bottom: 12),
      child: Material(
        color: AppColors.slate,
        borderRadius: BorderRadius.circular(20),
        clipBehavior: Clip.antiAlias,
        child: InkWell(
          onTap: () =>
              update(() => servicioExpandido = expandido ? null : service),
          child: AnimatedSize(
            duration: const Duration(milliseconds: 220),
            curve: Curves.easeInOut,
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      AnimatedContainer(
                        duration: const Duration(milliseconds: 220),
                        width: expandido ? 76 : 48,
                        height: expandido ? 76 : 48,
                        decoration: BoxDecoration(
                          color: AppColors.navy,
                          borderRadius: BorderRadius.circular(
                            expandido ? 18 : 14,
                          ),
                        ),
                        child: service.photo.isNotEmpty
                            ? ClipRRect(
                                borderRadius: BorderRadius.circular(
                                  expandido ? 18 : 14,
                                ),
                                child: Image.network(
                                  ApiService.imagenUrl(service.photo),
                                  width: expandido ? 76 : 48,
                                  height: expandido ? 76 : 48,
                                  fit: BoxFit.cover,
                                  errorBuilder: (_, error, stackTrace) =>
                                      Icon(service.icon),
                                ),
                              )
                            : Icon(service.icon, color: AppColors.softBlue),
                      ),
                      const SizedBox(width: 14),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            text(service.name, 15),
                            const SizedBox(height: 6),
                            Text(
                              '${service.minutes} min · \$${service.price}',
                              style: const TextStyle(
                                color: AppColors.mutedText,
                                fontSize: 12,
                              ),
                            ),
                          ],
                        ),
                      ),
                      Icon(
                        expandido ? Icons.expand_less : Icons.expand_more,
                        color: AppColors.softBlue,
                      ),
                    ],
                  ),
                  if (expandido) ...[
                    const SizedBox(height: 14),
                    Text(
                      service.detail.trim().isEmpty
                          ? 'No hay una descripción disponible para este elemento.'
                          : service.detail,
                      style: const TextStyle(
                        color: AppColors.mutedText,
                        fontSize: 13,
                        height: 1.5,
                      ),
                    ),
                    if (service.isPackage) ...[
                      const SizedBox(height: 14),
                      text('Servicios incluidos', 13),
                      const SizedBox(height: 8),
                      if (service.servicesIncluded.isEmpty)
                        Text(
                          'No hay servicios asociados a este paquete.',
                          style: const TextStyle(
                            color: AppColors.mutedText,
                            fontSize: 12,
                          ),
                        )
                      else
                        ...service.servicesIncluded.map(
                          (nombreServicio) => Padding(
                            padding: const EdgeInsets.only(bottom: 6),
                            child: Row(
                              children: [
                                const Icon(
                                  Icons.check_circle_outline,
                                  color: AppColors.softBlue,
                                  size: 16,
                                ),
                                const SizedBox(width: 8),
                                Expanded(
                                  child: Text(
                                    nombreServicio,
                                    style: const TextStyle(
                                      color: AppColors.mutedText,
                                      fontSize: 12,
                                    ),
                                  ),
                                ),
                              ],
                            ),
                          ),
                        ),
                    ],
                    const SizedBox(height: 12),
                    Align(
                      alignment: Alignment.centerRight,
                      child: TextButton.icon(
                        onPressed: () => reserve(service),
                        icon: const Icon(Icons.calendar_today, size: 16),
                        label: const Text('Reservar'),
                        style: TextButton.styleFrom(
                          foregroundColor: AppColors.softBlue,
                        ),
                      ),
                    ),
                  ],
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}
