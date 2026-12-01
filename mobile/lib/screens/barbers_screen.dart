part of '../navigation/app_shell.dart';

const _cutNames = ['Fade clásico', 'Textured crop', 'Taper fade', 'Side part'];
const _cutDescriptions = [
  'Degradado limpio y natural.',
  'Textura con volumen y estilo.',
  'Contornos definidos y transición suave.',
  'Estilo clásico con acabado elegante.',
];
const _ratings = ['4.9', '4.8', '4.7', '4.9'];
const _reviews = [320, 210, 185, 264];

extension BarbersGallery on _CloudBarberHomeState {
  Widget _barberPhoto(
    int index,
    String type, {
    double? width,
    double? height,
  }) => ClipRRect(
    borderRadius: BorderRadius.circular(12),
    child: Image.asset(
      'lib/assets/images/barber_${index}_$type.jpg',
      width: width,
      height: height,
      fit: BoxFit.cover,
    ),
  );

  Widget _comparisonPhoto(int i, String type, String label) => Expanded(
    child: ClipRRect(
      borderRadius: BorderRadius.circular(10),
      child: Stack(
        children: [
          AspectRatio(
            aspectRatio: 0.85,
            child: Image.asset(
              'lib/assets/images/barber_${i}_$type.jpg',
              fit: BoxFit.cover,
            ),
          ),
          Positioned(
            left: 0,
            right: 0,
            bottom: 0,
            child: Container(
              color: Colors.black.withValues(alpha: .8),
              padding: const EdgeInsets.symmetric(vertical: 5),
              child: Text(
                label,
                textAlign: TextAlign.center,
                style: const TextStyle(
                  fontSize: 11,
                  fontWeight: FontWeight.w700,
                ),
              ),
            ),
          ),
        ],
      ),
    ),
  );

  Widget _portfolio(int i) => Container(
    padding: const EdgeInsets.all(12),
    decoration: BoxDecoration(
      color: const Color(0xff181818),
      borderRadius: BorderRadius.circular(15),
      border: Border.all(color: const Color(0xff333333)),
    ),
    child: Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const Row(
          children: [
            Icon(Icons.content_cut, size: 15),
            SizedBox(width: 7),
            Text(
              'Portafolio de trabajos',
              style: TextStyle(fontSize: 13, fontWeight: FontWeight.w700),
            ),
          ],
        ),
        const SizedBox(height: 11),
        Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            _comparisonPhoto(i, 'antes', 'Antes'),
            const SizedBox(width: 8),
            _comparisonPhoto(i, 'despues', 'Después'),
            const SizedBox(width: 12),
            Expanded(
              flex: 1,
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    _cutNames[i],
                    style: const TextStyle(
                      fontWeight: FontWeight.w800,
                      fontSize: 14,
                    ),
                  ),
                  const SizedBox(height: 6),
                  Text(
                    _cutDescriptions[i],
                    style: const TextStyle(
                      fontSize: 12,
                      color: Color(0xffb1b1b1),
                      height: 1.3,
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
      ],
    ),
  );

  Widget _barberCard(int i) {
    final expanded = expandedBarber == i;
    return Container(
      margin: const EdgeInsets.only(bottom: 12),
      padding: const EdgeInsets.all(9),
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(21),
        border: Border.all(color: const Color(0xff363636)),
        gradient: const LinearGradient(
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
          colors: [Color(0xff272727), Color(0xff191919)],
        ),
      ),
      child: Column(
        children: [
          InkWell(
            borderRadius: BorderRadius.circular(14),
            onTap: () => update(() => expandedBarber = expanded ? -1 : i),
            child: Row(
              children: [
                _barberPhoto(i, 'perfil', width: 90, height: 90),
                const SizedBox(width: 15),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        barbers[i],
                        style: const TextStyle(
                          fontWeight: FontWeight.w800,
                          fontSize: 16,
                        ),
                      ),
                      const SizedBox(height: 6),
                      Container(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 10,
                          vertical: 4,
                        ),
                        decoration: BoxDecoration(
                          color: const Color(0xffa794e4),
                          borderRadius: BorderRadius.circular(20),
                        ),
                        child: Text(
                          roles[i],
                          style: const TextStyle(
                            color: Color(0xff20162b),
                            fontSize: 11,
                            fontWeight: FontWeight.w800,
                          ),
                        ),
                      ),
                      const SizedBox(height: 7),
                      Row(
                        children: [
                          const Icon(
                            Icons.star,
                            color: Color(0xfffbc34d),
                            size: 16,
                          ),
                          const SizedBox(width: 4),
                          Expanded(
                            child: Text(
                              '${_ratings[i]} (${_reviews[i]} reseñas)',
                              style: const TextStyle(
                                color: Colors.white54,
                                fontSize: 12,
                              ),
                            ),
                          ),
                        ],
                      ),
                    ],
                  ),
                ),
                Icon(
                  expanded ? Icons.expand_less : Icons.chevron_right,
                  color: Colors.white54,
                ),
              ],
            ),
          ),
          if (expanded) ...[
            const SizedBox(height: 9),
            _portfolio(i),
            const SizedBox(height: 9),
            SizedBox(
              width: double.infinity,
              child: OutlinedButton.icon(
                onPressed: () {
                  reserve();
                  update(() => barber = i);
                },
                icon: const Icon(Icons.calendar_month_outlined, size: 17),
                label: const Text('Reservar con este barbero'),
                style: OutlinedButton.styleFrom(
                  foregroundColor: const Color(0xffc6b8f4),
                  side: const BorderSide(color: Color(0xff504668)),
                ),
              ),
            ),
          ],
        ],
      ),
    );
  }

  Widget barbersGallery() => ListView(
    padding: const EdgeInsets.fromLTRB(20, 10, 20, 18),
    children: [
      Container(
        clipBehavior: Clip.antiAlias,
        decoration: BoxDecoration(
          borderRadius: BorderRadius.circular(23),
          border: Border.all(color: const Color(0xff2e2e2e)),
          gradient: const LinearGradient(
            begin: Alignment.topLeft,
            end: Alignment.bottomRight,
            colors: [Color(0xff292929), Color(0xff171717)],
          ),
        ),
        child: Stack(
          children: [
            Positioned(
              right: -22,
              bottom: -25,
              child: Icon(
                Icons.content_cut,
                size: 128,
                color: Colors.white.withValues(alpha: .06),
              ),
            ),
            const Padding(
              padding: EdgeInsets.all(20),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      Icon(
                        Icons.auto_awesome,
                        size: 15,
                        color: Color(0xffc3b7ee),
                      ),
                      SizedBox(width: 8),
                      Text(
                        'NUESTROS BARBEROS',
                        style: TextStyle(
                          fontSize: 11,
                          letterSpacing: 1.6,
                          fontWeight: FontWeight.w700,
                        ),
                      ),
                    ],
                  ),
                  SizedBox(height: 14),
                  Text.rich(
                    TextSpan(
                      children: [
                        TextSpan(text: 'Conoce a nuestro\nequipo de '),
                        TextSpan(
                          text: 'expertos',
                          style: TextStyle(color: Color(0xffa7a7a7)),
                        ),
                      ],
                    ),
                    style: TextStyle(
                      fontSize: 30,
                      height: 1.04,
                      letterSpacing: -1.2,
                      fontWeight: FontWeight.w800,
                    ),
                  ),
                  SizedBox(height: 12),
                  Text(
                    'Encuentra el barbero perfecto\npara tu estilo.',
                    style: TextStyle(
                      fontSize: 15,
                      height: 1.35,
                      color: Color(0xffbcbcbc),
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
      const SizedBox(height: 16),
      for (var i = 0; i < barbers.length; i++) _barberCard(i),
      const Center(
        child: Text(
          'Portafolios y reseñas ficticios · Demostración',
          style: TextStyle(fontSize: 11, color: Colors.white38),
        ),
      ),
    ],
  );
}
