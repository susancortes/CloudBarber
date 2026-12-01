import 'service.dart';

class Appointment {
  final Service service;
  final String barber, time, name, code;
  final DateTime date;
  Appointment(
    this.service,
    this.barber,
    this.date,
    this.time,
    this.name,
    this.code,
  );
}
