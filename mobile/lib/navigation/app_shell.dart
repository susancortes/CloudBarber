import 'package:flutter/material.dart';

import '../models/service.dart';
import '../models/appointment.dart';
import '../data/demo_catalog.dart';
import '../widgets/ui_components.dart';
part '../screens/home_screen.dart';
part '../screens/service_selection_screen.dart';
part '../screens/barber_selection_screen.dart';
part '../screens/booking_details_screen.dart';
part '../screens/confirmation_screen.dart';
part '../screens/appointments_screen.dart';
part '../screens/history_screen.dart';
part '../screens/barbers_screen.dart';
part 'shell_components.dart';

class CloudBarberHome extends StatefulWidget {
  const CloudBarberHome({
    super.key,
    required this.phone,
    this.customerName = '',
    this.initialPage = 0,
  });
  final String phone;
  final String customerName;
  final int initialPage;
  @override
  State<CloudBarberHome> createState() => _CloudBarberHomeState();
}

class _CloudBarberHomeState extends State<CloudBarberHome> {
  int page = 0, step = 0, barber = 0;
  int expandedBarber = 0;
  bool history = false, confirmed = false;
  Service selected = services.first;
  DateTime? date;
  String? time;
  final name = TextEditingController();
  final formKey = GlobalKey<FormState>();
  final List<Appointment> appointments = [];
  Appointment? latest;
  @override
  void initState() {
    super.initState();
    page = widget.initialPage;
    name.text = widget.customerName;
  }

  @override
  void dispose() {
    name.dispose();
    super.dispose();
  }

  void reserve([Service? service]) => setState(() {
    selected = service ?? selected;
    page = 1;
    step = 0;
    confirmed = false;
  });
  // Punto único de actualización del estado compartido de la sesión.
  void update(VoidCallback action) => setState(action);
  @override
  Widget build(BuildContext context) => Scaffold(
    body: Center(
      child: Container(
        constraints: const BoxConstraints(maxWidth: 460),
        decoration: const BoxDecoration(
          border: Border.symmetric(
            vertical: BorderSide(color: Color(0xff242424)),
          ),
        ),
        child: SafeArea(
          child: Column(
            children: [
              if (!confirmed) header(),
              Expanded(
                child: confirmed
                    ? confirmation()
                    : page == 0
                    ? home()
                    : page == 2
                    ? myAppointments()
                    : page == 3
                    ? barbersGallery()
                    : booking(),
              ),
              if (!confirmed && page != 1) navigation(),
              if (!confirmed && page == 1) footer(),
            ],
          ),
        ),
      ),
    ),
  );

  Widget booking() => switch (step) {
    0 => serviceSelection(),
    1 => barberSelection(),
    _ => bookingDetails(),
  };
}
