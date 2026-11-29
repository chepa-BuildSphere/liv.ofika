// Comparaison des positions GPS au moment de la remise (client qui scanne / livreur qui valide).
// Un écart trop grand ne bloque pas la livraison (le GPS peut être imprécis), il déclenche une alerte.

export type GpsPoint = { lat: number; lng: number; accuracy?: number | null };

const EARTH_RADIUS_M = 6_371_000;

/** Distance en mètres entre deux points (formule de haversine). */
export function distanceMeters(a: GpsPoint, b: GpsPoint): number {
  const rad = (d: number) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_M * Math.asin(Math.min(1, Math.sqrt(h)));
}

/** Marge de base : le client et le livreur sont censés être côte à côte, à quelques mètres. */
export const GPS_MISMATCH_BASE_M = 250;
/** Précision annoncée par un téléphone prise en compte au maximum (au-delà, le point est trop flou). */
export const GPS_MAX_COUNTED_ACCURACY_M = 500;

export type GpsComparison = { distanceM: number; toleranceM: number; mismatch: boolean } | null;

type MaybePoint = { lat?: number | null; lng?: number | null; accuracy?: number | null } | null | undefined;

/**
 * Compare le point du client (scan) à celui du livreur (validation).
 * Tolérance = 250 m + précision annoncée par chaque téléphone (plafonnée à 500 m chacune).
 * Retourne null si l'un des deux points manque : la preuve est alors déjà marquée « GPS absent ».
 */
export function compareHandoverPositions(client: MaybePoint, courier: MaybePoint): GpsComparison {
  if (client?.lat == null || client.lng == null || courier?.lat == null || courier.lng == null) return null;
  const acc = (v: number | null | undefined) => Math.min(Math.max(v ?? 0, 0), GPS_MAX_COUNTED_ACCURACY_M);
  const distanceM = Math.round(distanceMeters({ lat: client.lat, lng: client.lng }, { lat: courier.lat, lng: courier.lng }));
  const toleranceM = Math.round(GPS_MISMATCH_BASE_M + acc(client.accuracy) + acc(courier.accuracy));
  return { distanceM, toleranceM, mismatch: distanceM > toleranceM };
}
