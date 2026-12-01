import 'package:flutter/material.dart';

class Service {
  final String name, detail;
  final num price;
  final int minutes;
  final IconData icon;
  final int? id;
  final bool isPackage;

  const Service(
    this.name,
    this.detail,
    this.price,
    this.minutes,
    this.icon, {
    this.id,
    this.isPackage = false,
  });

  factory Service.fromJson(
    Map<String, dynamic> json, {
    bool isPackage = false,
  }) {
    final oferta = isPackage
        ? json['tieneOferta']
        : json['tiene_oferta'];

    final tieneOferta = oferta == true || oferta == 1;

    final precio = isPackage
        ? (tieneOferta
            ? json['precioOfertado']
            : json['precioRegular'])
        : (tieneOferta
            ? json['precio_ofertado']
            : json['precio']);

    final duracion = isPackage
        ? json['duracionTotal']
        : json['duracion'];

    return Service(
      (isPackage
          ? json['nombrePaquete']
          : json['nombre_servicio']).toString(),
      json['descripcion']?.toString() ?? '',
      num.tryParse(precio.toString()) ?? 0,
      int.tryParse(
        RegExp(r'\d+').firstMatch(duracion.toString())?.group(0) ?? '',
      ) ?? 30,
      isPackage ? Icons.auto_awesome : Icons.content_cut,
      id: int.parse(json['id'].toString()),
      isPackage: isPackage,
    );
  }
}