/**
 * BiomedTrain Open-Source Clinical Engineering Calculators (MIT)
 * Independent educational & biomedical engineering reference utilities.
 * No manufacturer affiliation or endorsement. Always follow official OEM manuals and hospital clinical protocols.
 */

export interface VentilatorMechanicsInput {
  peepCmH2O: number;
  deltaPsuppCmH2O?: number;
  pplatCmH2O?: number;
  tidalVolumeMl?: number;
}

export interface VentilatorMechanicsResult {
  targetedSupportAboveBaselineCmH2O: number | null;
  drivingPressureCmH2O: number | null;
  staticComplianceMlPerCmH2O: number | null;
}

/**
 * Computes relative-above-PEEP support target (e.g., Dräger Evita 4 PEEP + ΔPsupp),
 * Driving Pressure (ΔP = Pplat - PEEP), and Static Compliance (Cstat = Vt / (Pplat - PEEP)).
 */
export function computeVentilatorMechanics(input: VentilatorMechanicsInput): VentilatorMechanicsResult {
  const { peepCmH2O, deltaPsuppCmH2O, pplatCmH2O, tidalVolumeMl } = input;
  if (!Number.isFinite(peepCmH2O) || peepCmH2O < 0) {
    throw new RangeError('peepCmH2O must be a non-negative finite number');
  }
  const targetedSupportAboveBaselineCmH2O =
    typeof deltaPsuppCmH2O === 'number' && Number.isFinite(deltaPsuppCmH2O) && deltaPsuppCmH2O >= 0
      ? Number((peepCmH2O + deltaPsuppCmH2O).toFixed(2))
      : null;

  let drivingPressureCmH2O: number | null = null;
  let staticComplianceMlPerCmH2O: number | null = null;
  if (typeof pplatCmH2O === 'number' && Number.isFinite(pplatCmH2O) && pplatCmH2O > peepCmH2O) {
    drivingPressureCmH2O = Number((pplatCmH2O - peepCmH2O).toFixed(2));
    if (typeof tidalVolumeMl === 'number' && Number.isFinite(tidalVolumeMl) && tidalVolumeMl > 0) {
      staticComplianceMlPerCmH2O = Number((tidalVolumeMl / drivingPressureCmH2O).toFixed(2));
    }
  }
  return { targetedSupportAboveBaselineCmH2O, drivingPressureCmH2O, staticComplianceMlPerCmH2O };
}

/**
 * Computes ARDSNet Predicted Body Weight (PBW, kg) and 6-8 mL/kg protective tidal volume range.
 */
export function computeArdsnetPbw(sex: 'male' | 'female', heightCm: number): {
  pbwKg: number;
  vt6MlKg: number;
  vt8MlKg: number;
} {
  if (!Number.isFinite(heightCm) || heightCm < 120 || heightCm > 230) {
    throw new RangeError('heightCm must be between 120 and 230 cm');
  }
  const base = sex === 'male' ? 50.0 : 45.5;
  const pbwKg = Number((base + 0.91 * (heightCm - 152.4)).toFixed(1));
  return {
    pbwKg,
    vt6MlKg: Math.round(pbwKg * 6),
    vt8MlKg: Math.round(pbwKg * 8),
  };
}

export type AppliedPartType = 'B' | 'BF' | 'CF';

/**
 * Validates IEC 62353 Direct-Method Equipment Leakage Current & Protective Earth Resistance limits
 * (Class I / Class II medical electrical equipment recurrent testing reference).
 */
export function checkIec62353SafetyLimits(params: {
  equipmentClass: 'I' | 'II';
  appliedPart: AppliedPartType;
  earthResistanceOhms?: number;
  equipmentLeakageMicroAmps: number;
  appliedPartLeakageMicroAmps?: number;
}): { pass: boolean; failures: string[] } {
  const failures: string[] = [];
  if (params.equipmentClass === 'I' && typeof params.earthResistanceOhms === 'number') {
    if (params.earthResistanceOhms > 0.3) {
      failures.push(`Protective earth resistance ${params.earthResistanceOhms} Ω exceeds 0.3 Ω IEC 62353 recurrent limit`);
    }
  }
  const maxEquipUa = params.equipmentClass === 'I' ? 500 : 100;
  if (params.equipmentLeakageMicroAmps > maxEquipUa) {
    failures.push(`Direct equipment leakage ${params.equipmentLeakageMicroAmps} µA exceeds ${maxEquipUa} µA Class ${params.equipmentClass} limit`);
  }
  if (typeof params.appliedPartLeakageMicroAmps === 'number') {
    const maxApUa = params.appliedPart === 'CF' ? 50 : 5000;
    if (params.appliedPartLeakageMicroAmps > maxApUa) {
      failures.push(`Applied part (${params.appliedPart}) leakage ${params.appliedPartLeakageMicroAmps} µA exceeds ${maxApUa} µA limit`);
    }
  }
  return { pass: failures.length === 0, failures };
}
