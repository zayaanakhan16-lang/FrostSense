import type { StyleSpecification } from 'maplibre-gl';

const SATELLITE_TILES = [
  'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
];

const LABEL_TILES = [
  'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',
];

export const MAP_STYLE: StyleSpecification = {
  version: 8,
  name: 'FrostSense Dark Satellite',
  sources: {
    satellite: {
      type: 'raster',
      tiles: SATELLITE_TILES,
      tileSize: 256,
      maxzoom: 19,
      attribution: 'Imagery © Esri, Maxar, Earthstar Geographics',
    },
    labels: {
      type: 'raster',
      tiles: LABEL_TILES,
      tileSize: 256,
      maxzoom: 19,
      attribution: 'Labels © Esri',
    },
  },
  layers: [
    {
      id: 'space',
      type: 'background',
      paint: { 'background-color': '#040A14' },
    },
    {
      id: 'satellite',
      type: 'raster',
      source: 'satellite',
      paint: {
        'raster-opacity': 0.92,
        'raster-brightness-min': 0.02,
        'raster-brightness-max': 0.52,
        'raster-saturation': -0.32,
        'raster-contrast': 0.18,
        'raster-resampling': 'linear',
      },
    },
    {
      id: 'labels',
      type: 'raster',
      source: 'labels',
      paint: { 'raster-opacity': 0.92 },
    },
  ],
  sky: {
    'sky-color': '#050B18',
    'sky-horizon-blend': 0.5,
    'horizon-color': '#1E3A8A',
    'horizon-fog-blend': 0.6,
    'fog-color': '#050B18',
    'fog-ground-blend': 0.5,
    'atmosphere-blend': 0.8,
  },
};
