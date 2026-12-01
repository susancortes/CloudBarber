import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../navigation/app_shell.dart';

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
  final _code = TextEditingController();
  bool _sent = false;
  static const _tabs = [
    (0, 'Inicio', Icons.home_outlined),
    (3, 'Barberos', Icons.people_outline),
    (1, 'Reservar', Icons.calendar_month_outlined),
    (2, 'Mis citas', Icons.schedule),
  ];

  @override
  void dispose() {
    for (final c in [_name, _age, _phone, _code]) {
      c.dispose();
    }
    super.dispose();
  }

  void _open({bool guest = false, int page = 0}) {
    FocusScope.of(context).unfocus();
    Navigator.of(context).push(
      MaterialPageRoute(
        builder: (_) => CloudBarberHome(
          phone: guest ? 'Invitado' : '+52 ${_phone.text}',
          customerName: guest ? '' : _name.text.trim(),
          initialPage: page,
        ),
      ),
    );
  }

  void _continue() {
    if (!_form.currentState!.validate()) return;
    FocusScope.of(context).unfocus();
    if (!_sent) {
      setState(() => _sent = true);
      return;
    }
    _open();
  }

  InputDecoration _decoration(String label, IconData icon, {String? prefix}) =>
      InputDecoration(
        hintText: label,
        prefixText: prefix,
        prefixIcon: Icon(icon, color: Colors.white70),
        filled: true,
        fillColor: const Color(0xff1c1c1c),
        contentPadding: const EdgeInsets.symmetric(
          vertical: 18,
          horizontal: 18,
        ),
        hintStyle: const TextStyle(color: Color(0xffa5a5a5), fontSize: 14),
        border: OutlineInputBorder(borderRadius: BorderRadius.circular(20)),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(20),
          borderSide: const BorderSide(color: Color(0xff353535)),
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(20),
          borderSide: const BorderSide(color: Color(0xffb8a5f5)),
        ),
      );

  Widget _hero() => Container(
    clipBehavior: Clip.antiAlias,
    decoration: BoxDecoration(
      borderRadius: BorderRadius.circular(24),
      border: Border.all(color: const Color(0xff303030)),
      gradient: const LinearGradient(
        begin: Alignment.topLeft,
        end: Alignment.bottomRight,
        colors: [Color(0xff262626), Color(0xff171717)],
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
            color: Colors.white.withValues(alpha: .06),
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
                    color: Color(0xffc3b7ee),
                  ),
                  const SizedBox(width: 8),
                  Text(
                    _sent ? 'VERIFICA TU TELÉFONO' : 'INICIA SESIÓN',
                    style: const TextStyle(
                      fontSize: 11,
                      letterSpacing: 1.6,
                      color: Colors.white70,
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
                      _sent ? 'Un último paso' : 'Bienvenido/a',
                      style: const TextStyle(
                        fontSize: 34,
                        height: 1.08,
                        letterSpacing: -1.5,
                        fontWeight: FontWeight.w800,
                      ),
                    ),
                  ),
                  const Text('💈', style: TextStyle(fontSize: 32)),
                ],
              ),
              const SizedBox(height: 12),
              Text(
                _sent
                    ? 'Confirma tu número para entrar a CloudBarber.'
                    : 'Reserva tu corte y vive la experiencia CloudBarber.',
                style: const TextStyle(
                  fontSize: 16,
                  height: 1.35,
                  color: Color(0xffb4b4b4),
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
                _open(guest: true, page: tab.$1);
              },
            ),
        ],
      ),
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
              Padding(
                padding: const EdgeInsets.fromLTRB(22, 12, 22, 12),
                child: Row(
                  children: [
                    const CircleAvatar(
                      radius: 21,
                      backgroundColor: Color(0xff252525),
                      child: Icon(
                        Icons.content_cut,
                        color: Colors.white,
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
                      ),
                    ),
                    const Spacer(),
                    IconButton.outlined(
                      onPressed: _menu,
                      icon: const Icon(Icons.menu),
                    ),
                  ],
                ),
              ),
              Expanded(
                child: ListView(
                  padding: const EdgeInsets.fromLTRB(22, 8, 22, 20),
                  children: [
                    _hero(),
                    const SizedBox(height: 23),
                    Form(
                      key: _form,
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.stretch,
                        children: [
                          TextFormField(
                            controller: _name,
                            enabled: !_sent,
                            textCapitalization: TextCapitalization.words,
                            decoration: _decoration(
                              'Nombre completo',
                              Icons.person_outline,
                            ),
                            validator: (v) => (v ?? '').trim().length < 3
                                ? 'Escribe tu nombre completo'
                                : null,
                          ),
                          const SizedBox(height: 12),
                          TextFormField(
                            controller: _age,
                            enabled: !_sent,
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
                              final age = int.tryParse(v ?? '');
                              return age == null || age < 1 || age > 120
                                  ? 'Ingresa una edad válida'
                                  : null;
                            },
                          ),
                          const SizedBox(height: 12),
                          TextFormField(
                            controller: _phone,
                            enabled: !_sent,
                            keyboardType: TextInputType.phone,
                            inputFormatters: [
                              FilteringTextInputFormatter.digitsOnly,
                              LengthLimitingTextInputFormatter(10),
                            ],
                            decoration: _decoration(
                              'Número de teléfono',
                              Icons.phone_outlined,
                              prefix: '+52  ',
                            ),
                            validator: (v) => (v ?? '').length != 10
                                ? 'Ingresa 10 dígitos'
                                : null,
                          ),
                          if (_sent) ...[
                            const SizedBox(height: 12),
                            TextFormField(
                              controller: _code,
                              keyboardType: TextInputType.number,
                              inputFormatters: [
                                FilteringTextInputFormatter.digitsOnly,
                                LengthLimitingTextInputFormatter(6),
                              ],
                              decoration: _decoration(
                                'Código de verificación',
                                Icons.lock_outline,
                              ),
                              validator: (v) =>
                                  v != '123456' ? 'Código incorrecto' : null,
                            ),
                            const Padding(
                              padding: EdgeInsets.only(top: 9),
                              child: Text(
                                'Modo demostración: código 123456. No se envía SMS.',
                                style: TextStyle(
                                  color: Color(0xffb8a5f5),
                                  fontSize: 12,
                                ),
                              ),
                            ),
                            TextButton(
                              onPressed: () => setState(() {
                                _sent = false;
                                _code.clear();
                              }),
                              child: const Text('Editar datos'),
                            ),
                          ],
                          const SizedBox(height: 20),
                          FilledButton(
                            onPressed: _continue,
                            style: FilledButton.styleFrom(
                              backgroundColor: const Color(0xffeeeeee),
                              foregroundColor: Colors.black,
                              minimumSize: const Size.fromHeight(54),
                              shape: RoundedRectangleBorder(
                                borderRadius: BorderRadius.circular(19),
                              ),
                            ),
                            child: Row(
                              mainAxisAlignment: MainAxisAlignment.center,
                              children: [
                                Text(
                                  _sent ? 'Verificar e ingresar' : 'Ingresar',
                                  style: const TextStyle(
                                    fontSize: 15,
                                    fontWeight: FontWeight.w800,
                                  ),
                                ),
                                const SizedBox(width: 12),
                                const Icon(Icons.arrow_forward, size: 20),
                              ],
                            ),
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(height: 15),
                    const Row(
                      children: [
                        Expanded(child: Divider(color: Color(0xff424242))),
                        Padding(
                          padding: EdgeInsets.symmetric(horizontal: 14),
                          child: Text(
                            'o',
                            style: TextStyle(color: Colors.white54),
                          ),
                        ),
                        Expanded(child: Divider(color: Color(0xff424242))),
                      ],
                    ),
                    const SizedBox(height: 12),
                    OutlinedButton.icon(
                      onPressed: () => _open(guest: true),
                      icon: const Icon(Icons.calendar_month_outlined, size: 19),
                      label: const Text('Continuar como invitado'),
                      style: OutlinedButton.styleFrom(
                        foregroundColor: Colors.white,
                        minimumSize: const Size.fromHeight(48),
                        side: const BorderSide(color: Color(0xff555555)),
                      ),
                    ),
                    const SizedBox(height: 12),
                    const Text(
                      'Tu estilo, a tu tiempo.',
                      textAlign: TextAlign.center,
                      style: TextStyle(color: Colors.white38, fontSize: 12),
                    ),
                  ],
                ),
              ),
              Container(
                decoration: const BoxDecoration(
                  border: Border(top: BorderSide(color: Color(0xff292929))),
                ),
                padding: const EdgeInsets.symmetric(vertical: 10),
                child: Row(
                  children: [
                    for (final tab in _tabs)
                      Expanded(
                        child: InkWell(
                          onTap: () {
                            if (tab.$1 != 0) _open(guest: true, page: tab.$1);
                          },
                          child: Column(
                            mainAxisSize: MainAxisSize.min,
                            children: [
                              Container(
                                padding: const EdgeInsets.symmetric(
                                  horizontal: 15,
                                  vertical: 6,
                                ),
                                decoration: BoxDecoration(
                                  color: tab.$1 == 0
                                      ? const Color(0xff292929)
                                      : Colors.transparent,
                                  borderRadius: BorderRadius.circular(20),
                                ),
                                child: Icon(
                                  tab.$3,
                                  color: tab.$1 == 0
                                      ? Colors.white
                                      : Colors.grey,
                                ),
                              ),
                              const SizedBox(height: 3),
                              Text(
                                tab.$2,
                                style: TextStyle(
                                  fontSize: 11,
                                  color: tab.$1 == 0
                                      ? Colors.white
                                      : Colors.grey,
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
