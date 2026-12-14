export type DivisorMode = '6000' | '5000' | 'custom'

type CalculatorInput = {
  pieces: string
  lengthCm: string
  widthCm: string
  heightCm: string
  grossWeightKg: string
  divisorMode: DivisorMode
  customDivisor: string
}

export type CalculationResult = {
  pieceCount: number
  length: number
  width: number
  height: number
  grossWeight: number
  divisor: number
  totalCbm: number
  volumetricWeight: number
  chargeableWeight: number
  density: number
  basis: 'volume' | 'gross'
  isOversized: boolean
  isLongCargo: boolean
  isBulky: boolean
  isDense: boolean
}

export type CalculationState =
  | { valid: false; invalidFields: string[] }
  | { valid: true; invalidFields: []; result: CalculationResult }

function parsePositiveNumber(value: string) {
  if (!value.trim()) return null
  const parsed = Number(value)
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null
}

export function calculateChargeableWeight(input: CalculatorInput): CalculationState {
  const pieceCount = parsePositiveNumber(input.pieces)
  const length = parsePositiveNumber(input.lengthCm)
  const width = parsePositiveNumber(input.widthCm)
  const height = parsePositiveNumber(input.heightCm)
  const grossWeight = parsePositiveNumber(input.grossWeightKg)
  const customDivisor = parsePositiveNumber(input.customDivisor)
  const invalidFields = [
    ...(pieceCount === null || !Number.isInteger(pieceCount) ? ['pieces'] : []),
    ...(length === null ? ['length'] : []),
    ...(width === null ? ['width'] : []),
    ...(height === null ? ['height'] : []),
    ...(grossWeight === null ? ['grossWeight'] : []),
    ...(input.divisorMode === 'custom' && customDivisor === null ? ['divisor'] : []),
  ]

  if (invalidFields.length > 0 || pieceCount === null || length === null || width === null || height === null || grossWeight === null) {
    return { valid: false, invalidFields }
  }

  const divisor = input.divisorMode === 'custom' ? customDivisor! : Number(input.divisorMode)
  const totalCbm = pieceCount * length * width * height / 1000000
  const volumetricWeight = pieceCount * length * width * height / divisor
  const chargeableWeight = Math.max(grossWeight, volumetricWeight)
  const density = grossWeight / totalCbm

  if (![totalCbm, volumetricWeight, chargeableWeight, density].every(Number.isFinite) || totalCbm <= 0) {
    return { valid: false, invalidFields: ['pieces', 'length', 'width', 'height'] }
  }

  return {
    valid: true,
    invalidFields: [],
    result: {
      pieceCount,
      length,
      width,
      height,
      grossWeight,
      divisor,
      totalCbm,
      volumetricWeight,
      chargeableWeight,
      density,
      basis: volumetricWeight > grossWeight ? 'volume' : 'gross',
      isOversized: length > 300 || width > 240 || height > 160,
      isLongCargo: length > 300,
      isBulky: volumetricWeight > grossWeight * 1.15,
      isDense: grossWeight > volumetricWeight * 1.15,
    },
  }
}
