const degToRad = (deg: number): number => {
  return deg * (Math.PI / 180);
};

export const calculateDistance = (
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
): number => {
  const earthRadius = 6371;

  const dLat = degToRad(lat2 - lat1);
  const dLon = degToRad(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(degToRad(lat1)) * Math.cos(degToRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return earthRadius * c;
};

// Implements the Haversine formula to calculate the great-circle distance between two
// coordinates on Earth's surface — the shortest path along the sphere, not a flat plane.
// `a` is the squared chord length on a unit sphere, `c` is the central angle in radians,
// and multiplying by Earth's radius (6371 km) converts that angle into kilometres.
