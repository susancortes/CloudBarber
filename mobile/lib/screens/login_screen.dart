import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../navigation/app_shell.dart';
import '../services/api_service.dart';
import '../theme/app_theme.dart';

class LoginScreen extends StatefulWidget {
  const LoginScreen({super.key});

  @override
  State<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends State<LoginScreen> {
  final _form = GlobalKey<FormState>();

  final _name = TextEditingController();
  final _age = TextEditingController();
  final _phone = TextEditingController();
  final _password = TextEditingController();

  final ApiService _apiService = ApiService();

  bool _registrando = false;
  bool _cargando = false;
  bool _ocultarPassword = true;

  static const _tabs = [
    (0, 'Inicio', Icons.home_outlined),
    (3, 'Barberos', Icons.people_outline),
    (1, 'Reservar', Icons.calendar_month_outlined),
    (2, 'Mis citas', Icons.schedule),
  ];

  @override
  void dispose() {
    for (final c in [_name, _age, _phone, _password]) {
      c.dispose();
    }

    super.dispose();
  }

  void _open({
    bool guest = false,
    int page = 0,
    Map<String, dynamic>? sesion,
  }) {
    if (guest && _cargando) return;

    FocusScope.of(context).unfocus();

    Navigator.of(context).push(
      MaterialPageRoute(
        builder: (_) => CloudBarberHome(
          phone: guest
              ? 'Invitado'
              : '+52 ${sesion!['cliente']['telefono']}',
          customerName: guest
              ? ''
              : sesion!['cliente']['nombre'],
          token: guest ? null : sesion!['token'],
          initialPage: guest && page == 1 ? 0 : page,
        ),
      ),
    );
  }

  Future<void> _continue() async {
    if (_cargando) return;

    if (_form.currentState?.validate() != true) return;

    FocusScope.of(context).unfocus();

    setState(() => _cargando = true);

    try {
      final respuesta = _registrando
          ? await _apiService.registrarCliente(
              nombre: _name.text.trim(),
              edad: int.parse(_age.text),
              telefono: _phone.text,
              password: _password.text,
            )
          : await _apiService.loginCliente(
              telefono: _phone.text,
              password: _password.text,
            );

      if (!mounted) return;

      _password.clear();

      _open(sesion: respuesta);
    } catch (error) {
      if (!mounted) return;

      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text(error.toString()),
        ),
      );
    } finally {
      if (mounted) {
        setState(() => _cargando = false);
      }
    }
  }

  InputDecoration _decoration(
    String label,
    IconData icon, {
    String? prefix,
  }) =>
      InputDecoration(
        hintText: label,
        prefixText: prefix,
        prefixIcon: Icon(icon, color: AppColors.lightGray),
        filled: true,
        fillColor: AppColors.slate,
        contentPadding: const EdgeInsets.symmetric(
          vertical: 18,
          horizontal: 18,
        ),
        hintStyle: const TextStyle(
          color: AppColors.mutedText,
          fontSize: 14,
        ),
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(20),
        ),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(20),
          borderSide: BorderSide(
            color: AppColors.lightGray.withValues(alpha: .12),
          ),
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(20),
          borderSide: const BorderSide(
            color: AppColors.lightGray,
          ),
        ),
      );

  Widget _hero() => Container(
    clipBehavior: Clip.antiAlias,
    decoration: BoxDecoration(
      color: AppColors.slate,
      borderRadius: BorderRadius.circular(24),
      border: Border.all(
        color: AppColors.lightGray.withValues(alpha: .12),
      ),
    ),
    child: Stack(
      children: [
        Positioned(
          right: -18,
          bottom: -24,
          child: Icon(
            Icons.content_cut,
            size: 130,
            color: AppColors.lightGray.withValues(alpha: .06),
          ),
        ),
        Padding(
          padding: const EdgeInsets.all(24),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: [
                  const Icon(
                    Icons.auto_awesome,
                    size: 15,
                    color: AppColors.lightGray,
                  ),
                  const SizedBox(width: 8),
                  Text(
                    _registrando
                        ? 'CREA TU CUENTA'
                        : 'INICIA SESIÓN',
                    style: const TextStyle(
                      fontSize: 11,
                      letterSpacing: 1.6,
                      color: AppColors.mutedText,
                      fontWeight: FontWeight.w700,
                    ),
                  ),
                ],
              ),

              const SizedBox(height: 17),

              Row(
                children: [
                  Expanded(
                    child: Text(
                      _registrando
                          ? 'Únete a CloudBarber'
                          : 'Bienvenido/a',
                      style: const TextStyle(
                        fontSize: 34,
                        height: 1.08,
                        letterSpacing: -1.5,
                        fontWeight: FontWeight.w800,
                        color: AppColors.lightGray,
                      ),
                    ),
                  ),

                  const Text(
                    '💈',
                    style: TextStyle(fontSize: 32),
                  ),
                ],
              ),

              const SizedBox(height: 12),

              Text(
                _registrando
                    ? 'Crea tu cuenta y administra tus reservas.'
                    : 'Reserva tu corte y vive la experiencia CloudBarber.',
                style: const TextStyle(
                  fontSize: 16,
                  height: 1.35,
                  color: AppColors.mutedText,
                ),
              ),
            ],
          ),
        ),
      ],
    ),
  );

  void _menu() => showModalBottomSheet<void>(
    context: context,
    builder: (sheet) => SafeArea(
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          for (final tab in _tabs)
            ListTile(
              leading: Icon(tab.$3),
              title: Text(tab.$2),
              onTap: () {
                Navigator.pop(sheet);

                _open(
                  guest: true,
                  page: tab.$1,
                );
              },
            ),
        ],
      ),
    ),
  );

  Widget _formulario() => Form(
    key: _form,
    child: Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [

        // Campos para registrar una cuenta.
        if (_registrando) ...[
          TextFormField(
            controller: _name,
            enabled: !_cargando,
            textCapitalization: TextCapitalization.words,
            decoration: _decoration(
              'Nombre completo',
              Icons.person_outline,
            ),
            validator: (v) =>
                (v ?? '').trim().length < 3 ||
                    (v ?? '').trim().length > 100
                ? 'Ingresa un nombre válido'
                : null,
          ),

          const SizedBox(height: 12),

          TextFormField(
            controller: _age,
            enabled: !_cargando,
            keyboardType: TextInputType.number,
            inputFormatters: [
              FilteringTextInputFormatter.digitsOnly,
              LengthLimitingTextInputFormatter(3),
            ],
            decoration: _decoration(
              'Edad',
              Icons.cake_outlined,
            ),
            validator: (v) {
              final edad = int.tryParse(v ?? '');

              return edad == null ||
                      edad < 1 ||
                      edad > 120
                  ? 'Ingresa una edad válida'
                  : null;
            },
          ),

          const SizedBox(height: 12),
        ],

        // Número de teléfono.
        TextFormField(
          controller: _phone,
          enabled: !_cargando,
          keyboardType: TextInputType.phone,
          inputFormatters: [
            FilteringTextInputFormatter.digitsOnly,
            LengthLimitingTextInputFormatter(10),
          ],
          decoration: _decoration(
            'Número de teléfono',
            Icons.phone_outlined,
            prefix: '+52 ',
          ),
          validator: (v) => (v ?? '').length != 10
              ? 'Ingresa 10 dígitos'
              : null,
        ),

        const SizedBox(height: 12),

        // Contraseña.
        TextFormField(
          controller: _password,
          enabled: !_cargando,
          obscureText: _ocultarPassword,
          decoration: _decoration(
            'Contraseña',
            Icons.lock_outline,
          ).copyWith(
            suffixIcon: IconButton(
              onPressed: () {
                setState(() {
                  _ocultarPassword = !_ocultarPassword;
                });
              },
              icon: Icon(
                _ocultarPassword
                    ? Icons.visibility_off
                    : Icons.visibility,
                color: AppColors.lightGray,
              ),
            ),
          ),
          validator: (v) => (v ?? '').length < 8
              ? 'Mínimo 8 caracteres'
              : null,
        ),

        const SizedBox(height: 20),

        // Botón de registro o inicio de sesión.
        FilledButton(
          onPressed: _cargando ? null : _continue,
          style: FilledButton.styleFrom(
            backgroundColor: AppColors.lightGray,
            foregroundColor: AppColors.navy,
            minimumSize: const Size.fromHeight(54),
            shape: RoundedRectangleBorder(
              borderRadius: BorderRadius.circular(19),
            ),
          ),
          child: Row(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              if (_cargando)
                const SizedBox(
                  height: 20,
                  width: 20,
                  child: CircularProgressIndicator(
                    strokeWidth: 2,
                    color: AppColors.navy,
                  ),
                )
              else ...[
                Text(
                  _registrando
                      ? 'Crear cuenta'
                      : 'Ingresar',
                  style: const TextStyle(
                    fontSize: 15,
                    fontWeight: FontWeight.w800,
                  ),
                ),
                const SizedBox(width: 12),
                const Icon(
                  Icons.arrow_forward,
                  size: 20,
                ),
              ],
            ],
          ),
        ),

        const SizedBox(height: 8),

        // Cambiar entre registro e inicio de sesión.
        TextButton(
          onPressed: _cargando
              ? null
              : () {
                  setState(() {
                    _registrando = !_registrando;
                    _password.clear();
                  });
                },
          child: Text(
            _registrando
                ? '¿Ya tienes cuenta? Inicia sesión'
                : '¿No tienes cuenta? Regístrate',
            style: const TextStyle(
              color: AppColors.lightGray,
            ),
          ),
        ),
      ],
    ),
  );

  @override
  Widget build(BuildContext context) => Scaffold(
    body: Center(
      child: ConstrainedBox(
        constraints: const BoxConstraints(maxWidth: 460),
        child: SafeArea(
          child: Column(
            children: [

              // Encabezado.
              Padding(
                padding: const EdgeInsets.fromLTRB(
                  22, 12, 22, 12,
                ),
                child: Row(
                  children: [
                    const CircleAvatar(
                      radius: 21,
                      backgroundColor: AppColors.slate,
                      child: Icon(
                        Icons.content_cut,
                        color: AppColors.lightGray,
                        size: 22,
                      ),
                    ),

                    const SizedBox(width: 12),

                    const Text(
                      'CLOUDBARBER',
                      style: TextStyle(
                        fontWeight: FontWeight.w800,
                        letterSpacing: 1.2,
                        fontSize: 15,
                        color: AppColors.lightGray,
                      ),
                    ),

                    const Spacer(),

                    IconButton.outlined(
                      onPressed: _cargando ? null : _menu,
                      icon: const Icon(Icons.menu),
                    ),
                  ],
                ),
              ),

              // Contenido principal.
              Expanded(
                child: ListView(
                  padding: const EdgeInsets.fromLTRB(
                    22, 8, 22, 20,
                  ),
                  children: [
                    _hero(),

                    const SizedBox(height: 23),

                    _formulario(),

                    const SizedBox(height: 15),

                    const Row(
                      children: [
                        Expanded(
                          child: Divider(
                            color: AppColors.slate,
                          ),
                        ),
                        Padding(
                          padding: EdgeInsets.symmetric(
                            horizontal: 14,
                          ),
                          child: Text(
                            'o',
                            style: TextStyle(
                              color: AppColors.mutedText,
                            ),
                          ),
                        ),
                        Expanded(
                          child: Divider(
                            color: AppColors.slate,
                          ),
                        ),
                      ],
                    ),

                    const SizedBox(height: 12),

                    OutlinedButton.icon(
                      onPressed: _cargando
                          ? null
                          : () => _open(guest: true),
                      icon: const Icon(
                        Icons.calendar_month_outlined,
                        size: 19,
                      ),
                      label: const Text(
                        'Continuar como invitado',
                      ),
                      style: OutlinedButton.styleFrom(
                        foregroundColor: AppColors.lightGray,
                        minimumSize:
                            const Size.fromHeight(48),
                        side: const BorderSide(
                          color: AppColors.slate,
                        ),
                      ),
                    ),

                    const SizedBox(height: 12),

                    const Text(
                      'Tu estilo, a tu tiempo.',
                      textAlign: TextAlign.center,
                      style: TextStyle(
                        color: AppColors.mutedText,
                        fontSize: 12,
                      ),
                    ),
                  ],
                ),
              ),

              // Navegación inferior.
              Container(
                decoration: BoxDecoration(
                  color: AppColors.slate,
                  border: Border(
                    top: BorderSide(
                      color: AppColors.lightGray
                          .withValues(alpha: .12),
                    ),
                  ),
                ),
                padding: const EdgeInsets.symmetric(
                  vertical: 10,
                ),
                child: Row(
                  children: [
                    for (final tab in _tabs)
                      Expanded(
                        child: InkWell(
                          onTap: () {
                            if (!_cargando &&
                                tab.$1 != 0) {
                              _open(
                                guest: true,
                                page: tab.$1,
                              );
                            }
                          },
                          child: Column(
                            mainAxisSize: MainAxisSize.min,
                            children: [
                              Container(
                                padding:
                                    const EdgeInsets.symmetric(
                                  horizontal: 15,
                                  vertical: 6,
                                ),
                                decoration: BoxDecoration(
                                  color: tab.$1 == 0
                                      ? AppColors.navy
                                      : Colors.transparent,
                                  borderRadius:
                                      BorderRadius.circular(20),
                                ),
                                child: Icon(
                                  tab.$3,
                                  color: tab.$1 == 0
                                      ? AppColors.lightGray
                                      : AppColors.mutedText,
                                ),
                              ),

                              const SizedBox(height: 3),

                              Text(
                                tab.$2,
                                style: TextStyle(
                                  fontSize: 11,
                                  color: tab.$1 == 0
                                      ? AppColors.lightGray
                                      : AppColors.mutedText,
                                ),
                              ),
                            ],
                          ),
                        ),
                      ),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    ),
  );
}