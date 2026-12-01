import 'package:flutter_test/flutter_test.dart';
import 'package:cloudbarber/app.dart';

void main() {
  testWidgets('CloudBarber inicia correctamente', (tester) async {
    await tester.pumpWidget(const CloudBarberApp());
    expect(find.byType(CloudBarberApp), findsOneWidget);
  });
}