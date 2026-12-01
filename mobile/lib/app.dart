import 'package:flutter/material.dart';

import 'theme/app_theme.dart';
import 'screens/login_screen.dart';

class CloudBarberApp extends StatelessWidget {
  const CloudBarberApp({super.key});
  @override
  Widget build(BuildContext context) => MaterialApp(
    debugShowCheckedModeBanner: false,
    title: 'CloudBarber',
    theme: appTheme,
    home: const LoginScreen(),
  );
}
