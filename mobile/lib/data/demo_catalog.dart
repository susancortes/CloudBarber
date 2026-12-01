import 'package:flutter/material.dart';

import '../models/service.dart';

const services = [
  Service(
    'Corte de cabello',
    'Un corte a tu medida',
    250,
    45,
    Icons.content_cut,
  ),
  Service(
    'Arreglo de barba',
    'Perfilado y cuidado',
    200,
    30,
    Icons.face_outlined,
  ),
  Service('Corte + barba', 'Tu look completo', 320, 60, Icons.auto_fix_high),
  Service(
    'Afeitado clásico',
    'El ritual de siempre',
    200,
    35,
    Icons.face_retouching_natural,
  ),
];
const packages = [
  Service(
    'Paquete Premium',
    'Corte + Barba + Toalla',
    450,
    60,
    Icons.auto_awesome,
  ),
  Service('Paquete Básico', 'Corte + Lavado', 290, 50, Icons.content_cut),
];
const barbers = [
  'Diego Martínez',
  'Valeria López',
  'Mateo Sánchez',
  'Andrés León',
];
const roles = [
  'Barbero Senior',
  'Barbera Profesional',
  'Especialista en Fade',
  'Master Barber',
];
const months = [
  'ENE',
  'FEB',
  'MAR',
  'ABR',
  'MAY',
  'JUN',
  'JUL',
  'AGO',
  'SEP',
  'OCT',
  'NOV',
  'DIC',
];
