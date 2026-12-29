import test from 'node:test';
import assert from 'node:assert/strict';
import { validarClimaParaAplicacion, calcularPuntoRocio } from './climaEngine.ts';

test('validarClimaParaAplicacion - condiciones óptimas retorna APROBADO_PARA_PINTAR', () => {
  const climaOptimo = {
    temperaturaAmbiente: 24,
    temperaturaSustrato: 25,
    humedadRelativa: 60,
    puntoRocio: 15.5, // 25 - 15.5 = 9.5°C >= 3°C
  };

  const resultado = validarClimaParaAplicacion(climaOptimo);
  assert.equal(resultado.estatus, 'APROBADO_PARA_PINTAR');
  assert.match(resultado.mensaje, /Condiciones climáticas óptimas bajo norma SSPC/);
  assert.equal(resultado.detalles, undefined);
});

test('validarClimaParaAplicacion - humedad mayor al 85% bloquea por humedad alta', () => {
  const climaHumedadAlta = {
    temperaturaAmbiente: 20,
    temperaturaSustrato: 21,
    humedadRelativa: 88, // > 85%
    puntoRocio: 17.5,    // 21 - 17.5 = 3.5°C >= 3°C
  };

  const resultado = validarClimaParaAplicacion(climaHumedadAlta);
  assert.equal(resultado.estatus, 'BLOQUEADO_POR_CLIMA');
  assert.match(resultado.mensaje, /APLICACIÓN SUSPENDIDA/);
  assert.ok(resultado.detalles && resultado.detalles.length === 1);
  assert.match(resultado.detalles[0], /HUMEDAD ALTA: Está en 88%/);
});

test('validarClimaParaAplicacion - diferencia de sustrato vs punto de rocío menor a 3°C bloquea', () => {
  const climaRocioCritico = {
    temperaturaAmbiente: 22,
    temperaturaSustrato: 18,
    humedadRelativa: 70,
    puntoRocio: 16.2, // 18 - 16.2 = 1.8°C < 3°C
  };

  const resultado = validarClimaParaAplicacion(climaRocioCritico);
  assert.equal(resultado.estatus, 'BLOQUEADO_POR_CLIMA');
  assert.match(resultado.mensaje, /APLICACIÓN SUSPENDIDA/);
  assert.ok(resultado.detalles && resultado.detalles.length === 1);
  assert.match(resultado.detalles[0], /PUNTO DE ROCÍO CRÍTICO: La diferencia es de 1.8°C/);
});

test('validarClimaParaAplicacion - múltiples incumplimientos reporta ambas alertas', () => {
  const climaMultipleFallo = {
    temperaturaAmbiente: 19,
    temperaturaSustrato: 18,
    humedadRelativa: 92, // > 85%
    puntoRocio: 17.5,    // 18 - 17.5 = 0.5°C < 3°C
  };

  const resultado = validarClimaParaAplicacion(climaMultipleFallo);
  assert.equal(resultado.estatus, 'BLOQUEADO_POR_CLIMA');
  assert.ok(resultado.detalles && resultado.detalles.length === 2);
  assert.match(resultado.detalles[0], /HUMEDAD ALTA/);
  assert.match(resultado.detalles[1], /PUNTO DE ROCÍO CRÍTICO/);
});

test('calcularPuntoRocio - calcula el punto de rocío con fórmula psicrométrica', () => {
  // A 25°C y 50% HR, el punto de rocío es aprox 13.8°C - 13.9°C
  const roc = calcularPuntoRocio(25, 50);
  assert.ok(roc >= 13.5 && roc <= 14.2);
});
