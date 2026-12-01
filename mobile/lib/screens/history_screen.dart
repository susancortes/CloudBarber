part of '../navigation/app_shell.dart';

extension HistoryView on _CloudBarberHomeState {
  List<Widget> historyCards() => List.generate(3, (i) {
    final s = [services[0], services[1], packages[1]][i];
    return Padding(
      padding: const EdgeInsets.only(bottom: 12),
      child: panel(
        Row(
          children: [
            Container(
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(
                color: const Color(0xff292929),
                borderRadius: BorderRadius.circular(12),
              ),
              child: Column(
                children: [
                  text(['08', '22', '04'][i], 21),
                  muted(['ABR', 'MAR', 'FEB'][i]),
                ],
              ),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  text(s.name, 13),
                  const SizedBox(height: 6),
                  muted('${barbers[i]} · 11:00'),
                  const SizedBox(height: 6),
                  muted(
                    i == 2 ? 'Cancelada · Ejemplo' : 'Completada · Ejemplo',
                  ),
                ],
              ),
            ),
            Column(
              children: [
                text('\$${s.price}', 13),
                TextButton(
                  onPressed: () => reserve(s),
                  child: text('Repetir', 11),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  });
}
