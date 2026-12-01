part of '../navigation/app_shell.dart';

extension BarberSelectionView on _CloudBarberHomeState {
  Widget barberSelection() => ListView(
    padding: const EdgeInsets.all(24),
    children: [
      section('Elige quién hará tu corte'),
      muted('Todos nuestros barberos son profesionales certificados.'),
      const SizedBox(height: 23),
      ...List.generate(
        4,
        (i) => Padding(
          padding: const EdgeInsets.only(bottom: 10),
          child: InkWell(
            onTap: () => update(() => barber = i),
            child: panel(
              Row(
                children: [
                  CircleAvatar(
                    radius: 27,
                    backgroundImage: AssetImage(
                      'lib/assets/images/barber_${i}_perfil.jpg',
                    ),
                  ),
                  const SizedBox(width: 14),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        text(barbers[i], 15),
                        const SizedBox(height: 5),
                        muted(roles[i]),
                        const SizedBox(height: 5),
                        text(
                          '★★★★★  ${[4.9, 4.8, 4.7, 4.9][i]}',
                          11,
                          const Color(0xffbfbfbd),
                        ),
                      ],
                    ),
                  ),
                  Icon(
                    barber == i ? Icons.check_circle : Icons.circle_outlined,
                    size: 21,
                    color: barber == i ? Colors.white : Colors.grey,
                  ),
                ],
              ),
              active: barber == i,
            ),
          ),
        ),
      ),
    ],
  );
}
