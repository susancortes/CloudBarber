part of '../navigation/app_shell.dart';

extension BookingDetailsView on _CloudBarberHomeState {
  Widget bookingDetails() => ListView(
    padding: const EdgeInsets.all(24),
    children: [
      Form(
        key: formKey,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            text('Nombre completo'),
            const SizedBox(height: 12),
            TextFormField(
              controller: name,
              textCapitalization: TextCapitalization.words,
              decoration: InputDecoration(
                prefixIcon: const Icon(Icons.person_outline, size: 20),
                hintText: 'Escribe tu nombre…',
                filled: true,
                fillColor: const Color(0xff202020),
                border: OutlineInputBorder(
                  borderRadius: BorderRadius.circular(15),
                ),
              ),
              validator: (value) => value == null || value.trim().length < 2
                  ? 'Escribe tu nombre completo'
                  : null,
            ),
          ],
        ),
      ),
      const SizedBox(height: 25),
      section('Tu reserva'),
      panel(
        Row(
          children: [
            iconBox(selected.icon),
            const SizedBox(width: 12),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  text(selected.name, 14),
                  const SizedBox(height: 4),
                  muted('con ${barberosApi[barber].name}'),
                  muted('${selected.minutes} min'),
                ],
              ),
            ),
            text('\$${selected.price}', 16),
          ],
        ),
      ),
      const SizedBox(height: 20),
      section('Fecha'),
      InkWell(
        onTap: pickDate,
        child: panel(
          Row(
            children: [
              const Icon(Icons.calendar_month_outlined),
              const SizedBox(width: 12),
              Expanded(
                child: text(
                  date == null
                      ? 'Elegir fecha'
                      : '${date!.day} de ${months[date!.month - 1].toLowerCase()} de ${date!.year}',
                  14,
                ),
              ),
              const Icon(Icons.chevron_right),
            ],
          ),
        ),
      ),
      const SizedBox(height: 20),
      section('Horario'),
      if (date == null)
  muted('Selecciona una fecha primero'),

if (cargandoHorarios)
  const Center(child: CircularProgressIndicator()),

if (errorHorarios != null)
  muted(errorHorarios!),

if (date != null &&
    horariosApi.isEmpty &&
    !cargandoHorarios &&
    errorHorarios == null)
  muted('No hay horarios disponibles'),

if (date != null)
  TextButton.icon(
    onPressed: cargandoHorarios ? null : cargarHorarios,
    icon: const Icon(Icons.refresh),
    label: const Text('Actualizar horarios'),
  ),
      Wrap(
        spacing: 10,
        runSpacing: 10,
        children: horariosApi
            .map(
              (t) => SizedBox(
                width:
                    (MediaQuery.sizeOf(context).width.clamp(0, 460) - 60) / 2,
                child: InkWell(
                  onTap: () => update(() => time = t),
                  child: panel(
                    Center(child: text(t, 13)),
                    active: time == t,
                    padding: const EdgeInsets.all(14),
                  ),
                ),
              ),
            )
            .toList(),
      ),
    ],
  );
  Future<void> pickDate() async {
    final now = DateUtils.dateOnly(DateTime.now());
    final result = await showDatePicker(
      context: context,
      initialDate: date ?? now,
      firstDate: now,
      lastDate: now.add(const Duration(days: 365)),
      helpText: 'ELIGE LA FECHA DE TU CITA',
      cancelText: 'Cancelar',
      confirmText: 'Elegir',
    );
    if (result != null && mounted) {
  update(() => date = result);
  await cargarHorarios();
}
  }
}
