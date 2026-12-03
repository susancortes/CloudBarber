import 'dart:convert';
import 'dart:async';

import '../models/appointment.dart';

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

  Future<void> cancelarCita(String token, String id) async {
    final response = await http.patch(
      Uri.parse('$baseUrl/api/citas/mis-citas/$id/cancelar'),
      headers: {'Authorization': 'Bearer $token'},
    );

    if (response.statusCode != 200) {
      final datos = jsonDecode(response.body);

      throw Exception(datos['error'] ?? 'No se pudo cancelar la cita');
    }
  }

  Future<List<Appointment>> obtenerMisCitas(String token) async {
    final response = await http.get(
      Uri.parse('$baseUrl/api/citas/mis-citas'),
      headers: {'Authorization': 'Bearer $token'},
    );

    if (response.statusCode == 200) {
      final List datos = jsonDecode(response.body);

      return datos.map((json) {
        return Appointment.fromJson(json);
      }).toList();
    }

    throw Exception('No se pudieron consultar las citas');
  }

  Future<String> obtenerEstadoCita(String token, String id) async {
    final response = await http.get(
      Uri.parse('$baseUrl/api/citas/mis-citas/$id/estado'),
      headers: {'Authorization': 'Bearer $token'},
    );
    final datos = jsonDecode(response.body);

    if (response.statusCode == 200 && datos is Map<String, dynamic>) {
      final estado = datos['estado'];
      if (estado is String &&
          [
            'Pendiente',
            'Confirmada',
            'Realizada',
            'Cancelada',
          ].contains(estado)) {
        return estado;
      }
    }

    if (datos is Map<String, dynamic> && datos['error'] is String) {
      throw Exception(datos['error']);
    }

    throw Exception('No se pudo consultar el estado de la cita');
  }

  Future<Map<String, dynamic>> reservarCita({
    required String cliente,
    required String contacto,
    required DateTime fecha,
    required String hora,
    required int barberoId,
    required Service servicio,
    String? token,
  }) async {
    final fechaFormateada =
        '${fecha.year}-'
        '${fecha.month.toString().padLeft(2, '0')}-'
        '${fecha.day.toString().padLeft(2, '0')}';

    final response = await http.post(
      Uri.parse('$baseUrl/api/citas/reservar'),
      headers: {
        'Content-Type': 'application/json',
        if (token != null) 'Authorization': 'Bearer $token',
      },
      body: jsonEncode({
        'cliente': cliente,
        if (contacto.isNotEmpty && contacto != 'Invitado') 'contacto': contacto,
        'fecha': fechaFormateada,
        'hora': hora,
        'barberoId': barberoId,
        if (servicio.isPackage)
          'paqueteId': servicio.id
        else
          'servicioId': servicio.id,
      }),
    );

    final datos = jsonDecode(response.body);

    if (response.statusCode == 201) {
      return datos;
    }

    throw Exception(datos['error'] ?? 'No se pudo registrar la cita');
  }

  Future<Map<String, dynamic>> registrarCliente({
    required String nombre,
    required int edad,
    required String telefono,
    required String password,
  }) async {
    final response = await http.post(
      Uri.parse('$baseUrl/api/clientes/registro'),
      headers: {'Content-Type': 'application/json'},
      body: jsonEncode({
        'nombre': nombre,
        'edad': edad,
        'telefono': telefono,
        'password': password,
      }),
    );

    final datos = jsonDecode(response.body);

    if (response.statusCode == 201) {
      return datos;
    }

    throw Exception(datos['error'] ?? 'Error al registrarse');
  }

  Future<Map<String, dynamic>> loginCliente({
    required String telefono,
    required String password,
  }) async {
    final response = await http.post(
      Uri.parse('$baseUrl/api/clientes/login'),
      headers: {'Content-Type': 'application/json'},
      body: jsonEncode({'telefono': telefono, 'password': password}),
    );

    final datos = jsonDecode(response.body);

    if (response.statusCode == 200) {
      return datos;
    }

    throw Exception(datos['error'] ?? 'Error al iniciar sesión');
  }

  Future<List<Service>> obtenerServicios() async {
    final response = await http.get(Uri.parse('$baseUrl/api/servicios'));

    if (response.statusCode == 200) {
      final List datos = jsonDecode(response.body);

      return datos.map((json) {
        return Service.fromJson(json);
      }).toList();
    }

    throw Exception('Error al obtener servicios');
  }

  Future<List<Barber>> obtenerBarberos() async {
    final response = await http.get(Uri.parse('$baseUrl/api/barberos'));

    if (response.statusCode == 200) {
      final List datos = jsonDecode(response.body);

      return datos.map((json) {
        return Barber.fromJson(json);
      }).toList();
    }

    throw Exception('Error al obtener barberos');
  }

  Future<List<String>> obtenerHorarios({
    required DateTime fecha,
    required int barberoId,
    required Service servicio,
  }) async {
    final fechaFormateada =
        '${fecha.year}-'
        '${fecha.month.toString().padLeft(2, '0')}-'
        '${fecha.day.toString().padLeft(2, '0')}';

    final url = Uri.parse('$baseUrl/api/citas/disponibilidad').replace(
      queryParameters: {
        'fecha': fechaFormateada,
        'barberoId': barberoId.toString(),
        if (servicio.isPackage)
          'paqueteId': servicio.id.toString()
        else
          'servicioId': servicio.id.toString(),
      },
    );

    final response = await http.get(url);

    if (response.statusCode == 200) {
      final datos = jsonDecode(response.body);
      return List<String>.from(datos['horarios']);
    }

    throw Exception('Error al consultar horarios');
  }

  static String imagenUrl(String ruta) {
    if (ruta.isEmpty) return '';

    if (ruta.startsWith('http://') || ruta.startsWith('https://')) {
      return ruta;
    }

    return '$baseUrl${ruta.startsWith('/') ? ruta : '/$ruta'}';
  }

  Future<List<Service>> obtenerPaquetes() async {
    final response = await http.get(Uri.parse('$baseUrl/api/paquetes'));

    if (response.statusCode == 200) {
      final List datos = jsonDecode(response.body);

      return datos.map((json) {
        return Service.fromJson(json, isPackage: true);
      }).toList();
    }

    throw Exception('Error al obtener paquetes');
  }
}
