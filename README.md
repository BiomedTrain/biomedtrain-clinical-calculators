# BiomedTrain Clinical Engineering Calculators (TypeScript)

Open-source, zero-dependency TypeScript utility library for biomedical engineers (HTM/BMET) and ICU clinicians — powering interactive clinical engineering workflows at [BiomedTrain](https://biomedtrain.com/en/start).

## Included Modules
- **Ventilator Mechanics (`computeVentilatorMechanics`)**: Relative-above-PEEP support target (`PEEP + ΔPsupp`), Driving Pressure (`Pplat - PEEP`), and Static Compliance (`Vt / ΔP`).
- **ARDSNet Predicted Body Weight (`computeArdsnetPbw`)**: Predicted Body Weight (`kg`) and `6–8 mL/kg` lung-protective tidal volume bands.
- **IEC 62353 Recurrent Safety Validator (`checkIec62353SafetyLimits`)**: Class I/II protective earth resistance (`<= 0.3 Ω`), direct equipment leakage, and Type B/BF/CF applied-part leakage thresholds.

## Run Tests (Node 22+)
```bash
node --experimental-strip-types --test test/index.test.mjs
```

## Live Clinical Engineering SaaS Platform
Explore 19 hands-on 7-language ICU ventilator, defibrillator, and patient monitor modules (free samples with no sign-in):
- https://biomedtrain.com/en/start
- https://biomedtrain.com/en/cards
- https://biomedtrain.com/en/org/evaluation

> Independent clinical engineering education and software by BiomedTrain. No manufacturer affiliation or endorsement. Educational and engineering reference only — always follow official OEM manuals and hospital clinical protocols.
