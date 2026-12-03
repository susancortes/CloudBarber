import 'package:flutter/material.dart';

class Service {
  final String name, detail;
  final num price;
  final int minutes;
  final IconData icon;
  final int? id;
  final bool isPackage;
  final String photo;
  final List<String> servicesIncluded;

  const Service(
    this.name,
    this.detail,
    this.price,
    this.minutes,
    this.icon, {
    this.id,
    this.isPackage = false,
    this.photo = '',
    this.servicesIncluded = const [],
  });

  static int convertirDuracion(dynamic valor) {
    final texto = valor.toString().toLowerCase().trim();

    final horas = RegExp(r'(\d+)\s*(?:horas?|h)').firstMatch(texto);

    final minutos = RegExp(r'(\d+)\s*(?:minutos?|mins|min|m)')
        .firstMatch(texto);

    final total =
        (int.tryParse(horas?.group(1) ?? '') ?? 0) * 60 +
        (int.tryParse(minutos?.group(1) ?? '') ?? 0);

    return total > 0 ? total : int.tryParse(texto) ?? 30;
  }

  factory Service.fromJson(
    Map<String, dynamic> json, {
    bool isPackage = false,
  }) {
    final oferta = isPackage ? json['tieneOferta'] : json['tiene_oferta'];

    final tieneOferta = oferta == true || oferta == 1;

    final precio = isPackage
        ? (tieneOferta ? json['precioOfertado'] : json['precioRegular'])
        : (tieneOferta ? json['precio_ofertado'] : json['precio']);

    final duracion = isPackage ? json['duracionTotal'] : json['duracion'];
    final serviciosIncluidos = json['serviciosIncluidos'];

    return Service(
      (isPackage ? json['nombrePaquete'] : json['nombre_servicio']).toString(),
      json['descripcion']?.toString() ?? '',
      num.tryParse(precio.toString()) ?? 0,
      convertirDuracion(duracion),
      isPackage ? Icons.auto_awesome : Icons.content_cut,
      id: int.parse(json['id'].toString()),
      isPackage: isPackage,
      photo: json['foto']?.toString() ?? '',
      servicesIncluded: isPackage && serviciosIncluidos is List
          ? serviciosIncluidos.map((servicio) => servicio.toString()).toList()
          : const [],
    );
  }
}
