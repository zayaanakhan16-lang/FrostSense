import { useCallback, useState } from 'react';

export interface Coords {
  lat: number;
  lng: number;
  accuracy?: number;
}

export function useGeolocation() {
  const [coords, setCoords] = useState<Coords | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const locate = useCallback((): Promise<Coords> => {
    setLoading(true);
    setError(null);
    return new Promise((resolve, reject) => {
      if (!('geolocation' in navigator)) {
        const message = 'Location is not available in this browser';
        setError(message);
        setLoading(false);
        reject(new Error(message));
        return;
      }
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const next = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
            accuracy: position.coords.accuracy,
          };
          setCoords(next);
          setLoading(false);
          resolve(next);
        },
        (geoError) => {
          const message =
            geoError.code === geoError.PERMISSION_DENIED
              ? 'Location permission was denied'
              : 'Could not determine your location';
          setError(message);
          setLoading(false);
          reject(new Error(message));
        },
        { enableHighAccuracy: true, timeout: 10_000, maximumAge: 60_000 },
      );
    });
  }, []);

  return { coords, loading, error, locate };
}
