export type RoomInput = {
  lengthM: number
  widthM: number
  heightM: number
  openingsM2: number
}

export type RoomAreas = {
  perimeterM: number
  wallM2: number
  ceilingM2: number
  floorM2: number
}

export function roomAreas(room: RoomInput): RoomAreas {
  const { lengthM, widthM, heightM, openingsM2 } = room
  if (![lengthM, widthM, heightM, openingsM2].every(Number.isFinite)) {
    return {
      perimeterM: Number.NaN,
      wallM2: Number.NaN,
      ceilingM2: Number.NaN,
      floorM2: Number.NaN,
    }
  }
  const perimeterM = 2 * (lengthM + widthM)
  return {
    perimeterM,
    wallM2: Math.max(0, perimeterM * heightM - openingsM2),
    ceilingM2: lengthM * widthM,
    floorM2: lengthM * widthM,
  }
}

export type WallpaperInput = {
  rollWidthM: number
  rollLengthM: number
  repeatM: number
}

export type WallpaperResult = {
  strips: number
  stripsPerRoll: number
  rolls: number
}

export function wallpaperRolls(room: RoomInput, paper: WallpaperInput): WallpaperResult {
  const { perimeterM } = roomAreas(room)
  const { rollWidthM, rollLengthM, repeatM } = paper
  if (
    ![perimeterM, room.heightM, rollWidthM, rollLengthM, repeatM].every(Number.isFinite) ||
    rollWidthM <= 0 ||
    rollLengthM <= 0 ||
    repeatM < 0
  ) {
    return { strips: Number.NaN, stripsPerRoll: Number.NaN, rolls: Number.NaN }
  }
  const stripLength = room.heightM + repeatM
  const stripsPerRoll = stripLength > 0 ? Math.floor(rollLengthM / stripLength) : 0
  const strips = Math.ceil(perimeterM / rollWidthM)
  const rolls = stripsPerRoll > 0 ? Math.ceil(strips / stripsPerRoll) : Number.NaN
  return { strips, stripsPerRoll, rolls }
}

export function paintLiters(areaM2: number, coverageM2PerL: number, coats: number): number {
  if (
    ![areaM2, coverageM2PerL, coats].every(Number.isFinite) ||
    coverageM2PerL <= 0 ||
    coats <= 0
  ) {
    return Number.NaN
  }
  return (areaM2 * coats) / coverageM2PerL
}

export function tileCount(
  areaM2: number,
  tileWidthCm: number,
  tileHeightCm: number,
  reservePercent: number,
): number {
  if (
    ![areaM2, tileWidthCm, tileHeightCm, reservePercent].every(Number.isFinite) ||
    tileWidthCm <= 0 ||
    tileHeightCm <= 0 ||
    reservePercent < 0
  ) {
    return Number.NaN
  }
  const tileAreaM2 = (tileWidthCm * tileHeightCm) / 10_000
  return Math.ceil((areaM2 * (1 + reservePercent / 100)) / tileAreaM2)
}
