const RADIO_TIERRA_METROS = 6371000;

function aRadianes(grados: number): number {
  return (grados * Math.PI) / 180;
}

export function distanciaMetros(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
): number {
  const phi1 = aRadianes(lat1);
  const phi2 = aRadianes(lat2);
  const dPhi = aRadianes(lat2 - lat1);
  const dLambda = aRadianes(lon2 - lon1);

  const a =
    Math.sin(dPhi / 2) ** 2 +
    Math.cos(phi1) * Math.cos(phi2) * Math.sin(dLambda / 2) ** 2;

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return RADIO_TIERRA_METROS * c;
}
