import test from 'node:test';
import assert from 'node:assert/strict';
import { computeVentilatorMechanics, computeArdsnetPbw, checkIec62353SafetyLimits } from '../src/index.ts';

test('Evita 4 relative-above-PEEP target & driving pressure', () => {
  const r = computeVentilatorMechanics({ peepCmH2O: 5, deltaPsuppCmH2O: 10, pplatCmH2O: 20, tidalVolumeMl: 450 });
  assert.equal(r.targetedSupportAboveBaselineCmH2O, 15);
  assert.equal(r.drivingPressureCmH2O, 15);
  assert.equal(r.staticComplianceMlPerCmH2O, 30);
});

test('ARDSNet PBW calculation', () => {
  const r = computeArdsnetPbw('male', 175);
  assert.equal(r.pbwKg, 70.6);
  assert.equal(r.vt6MlKg, 424);
  assert.equal(r.vt8MlKg, 565);
});

test('IEC 62353 Class I CF safety limits pass and fail correctly', () => {
  assert.equal(checkIec62353SafetyLimits({ equipmentClass: 'I', appliedPart: 'CF', earthResistanceOhms: 0.14, equipmentLeakageMicroAmps: 180, appliedPartLeakageMicroAmps: 12 }).pass, true);
  const bad = checkIec62353SafetyLimits({ equipmentClass: 'I', appliedPart: 'CF', earthResistanceOhms: 0.45, equipmentLeakageMicroAmps: 620, appliedPartLeakageMicroAmps: 65 });
  assert.equal(bad.pass, false);
  assert.equal(bad.failures.length, 3);
});
