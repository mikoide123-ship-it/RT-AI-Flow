import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calcularEspesorHumedoWFT,
  calcularRendimientoTeorico,
  calcularRendimientoPractico,
  calcularConsumoRecubrimiento,
} from './coatingEngine.ts';

test('calcularEspesorHumedoWFT - calcula WFT a partir de DFT y % sólidos', () => {
  // DFT = 125 micras, Sólidos = 65% -> WFT = 125 / 0.65 = 192.3 micras
  const wft = calcularEspesorHumedoWFT(125, 65);
  assert.equal(wft, 192.3);
});

test('calcularRendimientoTeorico - calcula m2 por litro', () => {
  // Sólidos = 65%, DFT = 125 micras -> (65 * 10) / 125 = 5.2 m²/L
  const rendTeorico = calcularRendimientoTeorico(65, 125);
  assert.equal(rendTeorico, 5.2);
});

test('calcularRendimientoPractico - aplica factor de merma por sobreaspersión', () => {
  // Rendimiento teórico = 5.2 m²/L, 20% pérdida -> 5.2 * 0.8 = 4.16 m²/L
  const rendPractico = calcularRendimientoPractico(5.2, 20);
  assert.equal(rendPractico, 4.16);
});

test('calcularConsumoRecubrimiento - calcula consumo total para un área de acero', () => {
  // Área = 416 m², DFT = 125 micras, Sólidos = 65%, Pérdida = 20%
  // Rend práctico = 4.16 m²/L -> Litros = 416 / 4.16 = 100 L
  // Galones = 100 / 3.785 = 26.4 gal
  // Cubetas 19L = ceil(100 / 19) = 6 cubetas
  const resultado = calcularConsumoRecubrimiento({
    espesorSecoDeseadoDFT: 125,
    porcentajeSolidosVolumen: 65,
    porcentajePerdidaAplicacion: 20,
    areaTotalM2: 416,
  });

  assert.equal(resultado.espesorHumedoWFT, 192.3);
  assert.equal(resultado.rendimientoTeoricoM2Litro, 5.2);
  assert.equal(resultado.rendimientoPracticoM2Litro, 4.16);
  assert.equal(resultado.litrosTotalesRequeridos, 100);
  assert.equal(resultado.galonesTotalesRequeridos, 26.4);
  assert.equal(resultado.cubetas19LRequeridas, 6);
});
