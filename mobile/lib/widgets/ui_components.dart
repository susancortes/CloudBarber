import 'package:flutter/material.dart';
import '../theme/app_theme.dart';

// Componentes visuales compartidos por todas las pantallas.
Widget text(
  String value, [
  double size = 14,
  Color color = AppColors.lightGray,
  FontWeight weight = FontWeight.w600,
]) => Text(
  value,
  style: TextStyle(fontSize: size, color: color, fontWeight: weight),
);
Widget muted(String value) =>
    text(value, 12, AppColors.mutedText, FontWeight.w400);
Widget iconBox(IconData icon) => Container(
  width: 46,
  height: 46,
  decoration: BoxDecoration(
    color: AppColors.navy,
    borderRadius: BorderRadius.circular(14),
  ),
  child: Icon(icon, size: 23),
);
Widget panel(
  Widget child, {
  bool active = false,
  EdgeInsets padding = const EdgeInsets.all(16),
}) => Container(
  padding: padding,
  decoration: BoxDecoration(
    color: AppColors.slate,
    borderRadius: BorderRadius.circular(20),
    border: Border.all(
      color: active
          ? AppColors.lightGray
          : AppColors.lightGray.withValues(alpha: .12),
    ),
  ),
  child: child,
);
Widget button(String label, VoidCallback onTap, [IconData? icon]) => SizedBox(
  width: double.infinity,
  height: 52,
  child: FilledButton(
    style: FilledButton.styleFrom(
      backgroundColor: AppColors.lightGray,
      foregroundColor: AppColors.navy,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(15)),
    ),
    onPressed: onTap,
    child: Row(
      mainAxisAlignment: MainAxisAlignment.center,
      children: [
        text(label, 14, AppColors.navy),
        if (icon != null) ...[const SizedBox(width: 14), Icon(icon, size: 18)],
      ],
    ),
  ),
);
Widget section(String title, [Widget? trailing]) => Padding(
  padding: const EdgeInsets.only(bottom: 16, top: 8),
  child: Row(
    mainAxisAlignment: MainAxisAlignment.spaceBetween,
    children: [text(title, 18), if (trailing != null) trailing],
  ),
);