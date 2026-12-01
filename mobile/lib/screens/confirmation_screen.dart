part of '../navigation/app_shell.dart';

extension ConfirmationView on _CloudBarberHomeState {
  Widget confirmation() => Padding(
    padding: const EdgeInsets.all(28),
    child: Column(
      children: [
        const Spacer(),
        Container(
          width: 85,
          height: 85,
          decoration: BoxDecoration(
            shape: BoxShape.circle,
            color: const Color(0xff252525),
            border: Border.all(color: Colors.grey),
          ),
          child: const Icon(Icons.check, size: 38),
        ),
        const SizedBox(height: 28),
        text('¡Cita confirmada!', 27),
        const SizedBox(height: 14),
        Text(
          'Todo listo, ${latest!.name}. Te esperamos el ${latest!.date.day} de ${months[latest!.date.month - 1].toLowerCase()} a las ${latest!.time}.',
          textAlign: TextAlign.center,
          style: const TextStyle(color: Colors.grey, height: 1.7),
        ),
        const SizedBox(height: 30),
        panel(
          Column(
            children: [
              muted('CÓDIGO DE RESERVA'),
              const SizedBox(height: 10),
              text(latest!.code, 21),
            ],
          ),
        ),
        const Spacer(flex: 2),
        button(
          'Volver al inicio',
          () => update(() {
            confirmed = false;
            page = 0;
          }),
        ),
        const SizedBox(height: 12),
        TextButton(
          onPressed: () => update(() {
            confirmed = false;
            page = 2;
            history = false;
          }),
          child: muted('Ver detalles de la cita'),
        ),
        const SizedBox(height: 10),
      ],
    ),
  );
}
