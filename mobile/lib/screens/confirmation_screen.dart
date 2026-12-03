part of '../navigation/app_shell.dart';

extension ConfirmationView on _CloudBarberHomeState {
  Widget confirmation() {
    final cita = latest!;
    final pendiente = cita.estado == 'Pendiente';
    final cancelada = cita.estado == 'Cancelada';

    return Padding(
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
              border: Border.all(
                color: pendiente
                    ? Colors.orangeAccent
                    : cancelada
                    ? Colors.redAccent
                    : Colors.greenAccent,
              ),
            ),
            child: Icon(
              pendiente
                  ? Icons.hourglass_top
                  : cancelada
                  ? Icons.close
                  : Icons.check,
              size: 38,
              color: pendiente
                  ? Colors.orangeAccent
                  : cancelada
                  ? Colors.redAccent
                  : Colors.greenAccent,
            ),
          ),
          const SizedBox(height: 28),
          text(
            pendiente
                ? 'Solicitud enviada'
                : cancelada
                ? 'Cita cancelada'
                : '¡Cita confirmada!',
            27,
          ),
          const SizedBox(height: 14),
          Text(
            pendiente
                ? esperaMaximaAlcanzada
                      ? 'Tu cita sigue pendiente. La barbería aún no la confirma; revisa tus próximas citas o vuelve a consultar su estado.'
                      : 'Hola, ${cita.name}. Tu solicitud para el ${cita.date.day} de ${months[cita.date.month - 1].toLowerCase()} a las ${cita.time} está pendiente. Espera un máximo de 10 minutos mientras el administrador confirma tu cita.'
                : cancelada
                ? 'Tu solicitud para el ${cita.date.day} de ${months[cita.date.month - 1].toLowerCase()} a las ${cita.time} fue cancelada. Contacta con la barbería si necesitas más información.'
                : 'Todo listo, ${cita.name}. Te esperamos el ${cita.date.day} de ${months[cita.date.month - 1].toLowerCase()} a las ${cita.time}.',
            textAlign: TextAlign.center,
            style: const TextStyle(color: Colors.grey, height: 1.7),
          ),
          if (errorSeguimientoCita != null && pendiente) ...[
            const SizedBox(height: 10),
            Text(
              'No se pudo actualizar el estado. Comprueba tu conexión e inténtalo de nuevo.',
              textAlign: TextAlign.center,
              style: const TextStyle(color: Colors.orangeAccent, height: 1.5),
            ),
          ],
          const SizedBox(height: 30),
          panel(
            Column(
              children: [
                muted('CÓDIGO DE RESERVA'),
                const SizedBox(height: 10),
                text(cita.code, 21),
              ],
            ),
          ),
          if (pendiente) ...[
            const SizedBox(height: 12),
            OutlinedButton.icon(
              onPressed: consultandoEstadoCita ? null : consultarEstadoCita,
              icon: consultandoEstadoCita
                  ? const SizedBox(
                      width: 16,
                      height: 16,
                      child: CircularProgressIndicator(strokeWidth: 2),
                    )
                  : const Icon(Icons.refresh),
              label: const Text('Consultar estado ahora'),
            ),
          ],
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
}
