import 'package:flutter/material.dart';

import 'service.dart';

class Appointment {
  final Service service;
  final String barber, time, name, code;
  final DateTime date;
  final String estado;

  Appointment(
    this.service,
    this.barber,
    this.date,
    this.time,
    this.name,
    this.code, {
    this.estado = 'Pendiente',
  });

  factory Appointment.fromJson(Map<String, dynamic> json) {
    return Appointment(
      Service(
        json['servicioOpaquete'] ?? 'Servicio',
        '',
        num.tryParse(json['precioTotal'].toString()) ?? 0,
        int.tryParse(json['duracionMinutos'].toString()) ?? 0,
        Icons.content_cut,
      ),
      json['barberoAsignado'] ?? 'Sin asignar',
      DateTime.parse(json['fecha']),
      json['hora'].toString().replaceAll(' h', ''),
      json['cliente'] ?? '',
      json['id'].toString(),
      estado: json['estado'] ?? 'Pendiente',
    );
  }
}
