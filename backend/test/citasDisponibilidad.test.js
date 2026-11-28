const test = require('node:test');
const assert = require('node:assert/strict');
const {
    convertirDuracionAMinutos,
    obtenerHorarioAtencion,
    obtenerHorariosDisponibles,
} = require('../src/utils/citasDisponibilidad');

test('interpreta duraciones comunes del catálogo', () => {
    assert.equal(convertirDuracionAMinutos('30 min'), 30);
    assert.equal(convertirDuracionAMinutos('1 hora 15 minutos'), 75);
    assert.equal(convertirDuracionAMinutos('60'), 60);
    assert.equal(convertirDuracionAMinutos('sin duración'), null);
});

test('aplica horarios distintos entre semana y fin de semana', () => {
    assert.deepEqual(obtenerHorarioAtencion('2026-10-19'), { apertura: 600, cierre: 1200 });
    assert.deepEqual(obtenerHorarioAtencion('2026-10-17'), { apertura: 780, cierre: 1200 });
    assert.equal(obtenerHorarioAtencion('2026-02-30'), null);
});

test('genera inicios cada media hora y no permite exceder el cierre', () => {
      const entreSemana = obtenerHorariosDisponibles(
          '2030-10-14',
          60,
          [],
          new Date('2030-10-13T12:00:00'),
      );
      const finDeSemana = obtenerHorariosDisponibles(
          '2030-10-19',
          60,
          [],
          new Date('2030-10-13T12:00:00'),
      );

      assert.equal(entreSemana[0], '10:00');
      assert.equal(entreSemana[entreSemana.length - 1], '19:00');
      assert.equal(finDeSemana[0], '13:00');
      assert.equal(finDeSemana[finDeSemana.length - 1], '19:00');
      assert.equal(entreSemana.length, 19);
});

test('bloquea el intervalo completo de las citas existentes', () => {
    const slots = obtenerHorariosDisponibles(
        '2030-10-14',
        60,
        [{ hora: '10:30 h', duracionMinutos: 45 }],
        new Date('2030-10-13T12:00:00'),
    );

    assert.deepEqual(slots.slice(0, 4), ['11:30', '12:00', '12:30', '13:00']);
    assert.ok(!slots.includes('10:30'));
    assert.ok(!slots.includes('11:00'));
});

test('no ofrece horarios cuando una cita existente tiene duración inválida', () => {
    assert.deepEqual(
        obtenerHorariosDisponibles(
            '2030-10-14',
            30,
            [{ hora: '10:00 h', duracionMinutos: null }],
            new Date('2030-10-13T12:00:00'),
        ),
        [],
    );
});
