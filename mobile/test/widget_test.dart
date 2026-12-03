import 'package:flutter_test/flutter_test.dart';
import 'package:cloudbarber/app.dart';
import 'package:cloudbarber/models/service.dart';

void main() {
  test('lee los servicios incluidos en la respuesta de un paquete', () {
    final paquete = Service.fromJson({
      'id': 7,
      'nombrePaquete': 'Paquete de prueba',
      'descripcion': 'Descripción',
      'duracionTotal': '60 min',
      'precioRegular': 250,
      'serviciosIncluidos': ['Corte', 'Barba'],
    }, isPackage: true);

    expect(paquete.servicesIncluded, ['Corte', 'Barba']);
  });

  testWidgets('CloudBarber inicia correctamente', (tester) async {
    await tester.pumpWidget(const CloudBarberApp());
    expect(find.byType(CloudBarberApp), findsOneWidget);
  });
}
