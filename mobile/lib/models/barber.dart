class Barber {
  final int id;
  final String name;
  final String role;
  final String photo;
  final List<BarberCut> cuts;

  Barber({
    required this.id,
    required this.name,
    required this.role,
    required this.photo,
    required this.cuts,
  });

  factory Barber.fromJson(Map<String, dynamic> json) {
    return Barber(
      id: int.parse(json['id'].toString()),
      name: json['nombre'] ?? '',
      role: json['rol'] ?? '',
      photo: json['fotoPerfil'] ?? '',
      cuts: (json['historialCortes'] as List? ?? [])
          .map((item) => BarberCut.fromJson(item))
          .toList(),
    );
  }
}

class BarberCut {
  final String title;
  final String description;
  final String before;
  final String after;

  BarberCut({
    required this.title,
    required this.description,
    required this.before,
    required this.after,
  });

  factory BarberCut.fromJson(Map<String, dynamic> json) {
    return BarberCut(
      title: json['tituloCorte'] ?? '',
      description: json['descripcion'] ?? '',
      before: json['fotoAntes'] ?? '',
      after: json['fotoDespues'] ?? '',
    );
  }
}