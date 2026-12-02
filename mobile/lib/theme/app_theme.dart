import 'package:flutter/material.dart';

class AppColors {
  static const Color lightGray = Color(0xFFD9D9D9); // texto, iconos, botones principales
  static const Color navy = Color(0xFF161B2C);      // fondo y superficies principales
  static const Color slate = Color(0xFF272F4A);     // acentos, bordes, navegación
  static const Color mutedText = Color(0xB3D9D9D9); // gris claro con transparencia
  static const Color softBlue = Color(0xFF93C5FD); // azul suave, como los íconos
}

final appTheme = ThemeData(
  brightness: Brightness.dark,
  scaffoldBackgroundColor: AppColors.navy,
  colorScheme: const ColorScheme.dark(
    primary: AppColors.lightGray,
    onPrimary: AppColors.navy,
    secondary: AppColors.slate,
    onSecondary: AppColors.lightGray,
    surface: AppColors.slate,
    onSurface: AppColors.lightGray,
  ),
  fontFamily: 'Arial',
  useMaterial3: true,
  dividerColor: AppColors.slate,
  iconTheme: const IconThemeData(color: AppColors.lightGray),
  inputDecorationTheme: InputDecorationTheme(
    filled: true,
    fillColor: AppColors.slate,
    hintStyle: const TextStyle(color: AppColors.mutedText),
    border: OutlineInputBorder(
      borderRadius: BorderRadius.circular(16),
      borderSide: const BorderSide(color: AppColors.slate),
    ),
    focusedBorder: OutlineInputBorder(
      borderRadius: BorderRadius.circular(16),
      borderSide: const BorderSide(color: AppColors.lightGray),
    ),
  ),
  elevatedButtonTheme: ElevatedButtonThemeData(
    style: ElevatedButton.styleFrom(
      backgroundColor: AppColors.lightGray,
      foregroundColor: AppColors.navy,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(28),
      ),
    ),
  ),
  outlinedButtonTheme: OutlinedButtonThemeData(
    style: OutlinedButton.styleFrom(
      foregroundColor: AppColors.lightGray,
      side: const BorderSide(color: AppColors.slate),
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(28),
      ),
    ),
  ),
);