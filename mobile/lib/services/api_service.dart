import 'dart:convert';
import 'package:http/http.dart' as http;
import '../models/service.dart';
import '../models/barber.dart';
class ApiService {
  static const String baseUrl = 'http://10.0.2.2:4000';

  Future<Map<String, dynamic>> comprobarConexion() async {
    final response = await http.get(Uri.parse(baseUrl));

    if (response.statusCode == 200) {
      return jsonDecode(response.body);
    }

    throw Exception('Error al conectar con el servidor');
  }

  Future<List<Service>> obtenerServicios() async {
    final response = await http.get(
      Uri.parse('$baseUrl/api/servicios'),
    );

    if (response.statusCode == 200) {
      final List datos = jsonDecode(response.body);

      return datos.map((json) {
        return Service.fromJson(json);
      }).toList();
    }

    throw Exception('Error al obtener servicios');
  }
  Future<List<Barber>> obtenerBarberos() async {
  final response = await http.get(
    Uri.parse('$baseUrl/api/barberos'),
  );

  if (response.statusCode == 200) {
    final List datos = jsonDecode(response.body);

    return datos.map((json) {
      return Barber.fromJson(json);
    }).toList();
  }

  throw Exception('Error al obtener barberos');
}

static String imagenUrl(String ruta) {
  if (ruta.isEmpty) return '';

  if (ruta.startsWith('http://') ||
      ruta.startsWith('https://')) {
    return ruta;
  }

  return '$baseUrl${ruta.startsWith('/') ? ruta : '/$ruta'}';
}

  Future<List<Service>> obtenerPaquetes() async {
    final response = await http.get(
      Uri.parse('$baseUrl/api/paquetes'),
    );

    if (response.statusCode == 200) {
      final List datos = jsonDecode(response.body);

      return datos.map((json) {
        return Service.fromJson(json, isPackage: true);
      }).toList();
    }

    throw Exception('Error al obtener paquetes');
  }
}