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
          border: Border.all(color: const Color(0xFF2563EB)),
          boxShadow: [
            BoxShadow(
              color: const Color(0xFF2563EB).withValues(alpha: 0.18),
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
                    const ColoredBox(color: Color(0xFF102750)),
              ),
            ),
            Positioned.fill(
              child: DecoratedBox(
                decoration: BoxDecoration(
                  gradient: LinearGradient(
                    begin: Alignment.centerLeft,
                    end: Alignment.bottomRight,
                    colors: [
                      const Color(0xFF07152E).withValues(alpha: 0.95),
                      const Color(0xFF123B7A).withValues(alpha: 0.80),
                      const Color(0xFF2563EB).withValues(alpha: 0.45),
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
                color: Colors.white.withValues(alpha: 0.10),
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
                        color: Color(0xFF93C5FD),
                        size: 18,
                      ),
                      SizedBox(width: 8),
                      Expanded(
                        child: Text(
                          'TU ESTILO, A TU TIEMPO',
                          style: TextStyle(
                            color: Color(0xFFDBEAFE),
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
                          style: TextStyle(color: Color(0xFF93C5FD)),
                        ),
                      ],
                    ),
                    style: TextStyle(
                      color: Colors.white,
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
                        backgroundColor: const Color(0xFF2563EB),
                        foregroundColor: Colors.white,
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
        'Servicios',
        TextButton(
          onPressed: () => reserve(),
          child: const Text(
            'Ver todos',
            style: TextStyle(color: Color(0xFF93C5FD)),
          ),
        ),
      ),
      ...serviciosApi
          .take(3)
          .map(
            (service) => Padding(
              padding: const EdgeInsets.only(bottom: 12),
              child: Material(
                color: const Color(0xFF142038),
                borderRadius: BorderRadius.circular(20),
                clipBehavior: Clip.antiAlias,
                child: InkWell(
                  onTap: () => reserve(service),
                  child: Padding(
                    padding: const EdgeInsets.all(16),
                    child: Row(
                      children: [
                        Container(
                          width: 46,
                          height: 46,
                          decoration: BoxDecoration(
                            color: const Color(0xFF1E3A5F),
                            borderRadius: BorderRadius.circular(14),
                          ),
                          child: service.photo.isNotEmpty
                              ? ClipRRect(
                                  borderRadius: BorderRadius.circular(14),
                                  child: Image.network(
                                    ApiService.imagenUrl(service.photo),
                                    width: 46,
                                    height: 46,
                                    fit: BoxFit.cover,
                                    errorBuilder: (_, error, stackTrace) =>
                                        Icon(service.icon),
                                  ),
                                )
                              : Icon(
                                  service.icon,
                                  color: const Color(0xFF93C5FD),
                                ),
                        ),
                        const SizedBox(width: 14),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              text(service.name, 15),
                              const SizedBox(height: 6),
                              Text(
                                '${service.minutes} min · desde \$${service.price}',
                                style: const TextStyle(
                                  color: Color(0xFFB5C5DD),
                                  fontSize: 12,
                                ),
                              ),
                            ],
                          ),
                        ),
                        const Icon(
                          Icons.chevron_right,
                          color: Color(0xFF93C5FD),
                        ),
                      ],
                    ),
                  ),
                ),
              ),
            ),
          ),
    ],
  );
}
