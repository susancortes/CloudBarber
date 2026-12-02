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
          border: Border.all(
            color: AppColors.softBlue.withValues(alpha: 0.35),
          ),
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
        'Servicios',
        TextButton(
          onPressed: () => reserve(),
          child: const Text(
            'Ver todos',
            style: TextStyle(color: AppColors.softBlue),
          ),
        ),
      ),
      ...serviciosApi
          .take(3)
          .map(
            (service) => Padding(
              padding: const EdgeInsets.only(bottom: 12),
              child: Material(
                color: AppColors.slate,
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
                            color: AppColors.navy,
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
                                  color: AppColors.softBlue,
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
                                  color: AppColors.mutedText,
                                  fontSize: 12,
                                ),
                              ),
                            ],
                          ),
                        ),
                        const Icon(
                          Icons.chevron_right,
                          color: AppColors.softBlue,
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