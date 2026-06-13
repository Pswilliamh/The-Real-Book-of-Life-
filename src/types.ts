export interface GematriaFrequency {
  letter: string;
  name: string;
  gematria: number;
  frequencyHz: number;
  meaning: string;
}

export interface DayLayersVisibility {
  firmamentDome: boolean;
  sunMoonStars: boolean;
  horizontalWaterPlane: boolean;
  earthCrust: boolean;
  sedimentLayers: boolean;
  foundationalColumns: boolean;
  waterRecycledLoop: boolean;
}

export interface CreationDay {
  day: number;
  title: string;
  scripture: string;
  description: string;
  frequencies: GematriaFrequency[];
  atmosphericPressure: number; // in kPa (e.g. 101.3 kPa, hyperbaric chambers)
  firmamentTemperature: number; // in Kelvin
  layersVisibility: DayLayersVisibility;
  primaryVortexPole: 3 | 6 | 9;
}

export interface FoundationalColumn {
  id: 'aquatic' | 'living_core' | 'crystalline' | 'temple';
  name: string;
  state: 'active' | 'stabilized' | 'responsive' | 'dormant';
  frequencyHz: number;
  resonanceFactor: number;
  fluidFlowGpm: number;
  color: string;
  description: string;
}

export interface SedimentLayer {
  id: string;
  name: string;
  thickness: number; // percentage (0-100)
  density: number; // g/cm³
  properties: string;
  color: string;
}

export interface CelestialCoordinate {
  x: number;
  y: number;
  z: number;
}

export interface SystemStatus {
  firmamentPressure: number; // in Atmospheres
  vacuumSealPct: number;
  localizedWaterCycleFlow: number; // in L/min
  vortexFrequency9: number; // Hz
  vortexFrequency6: number; // Hz
  vortexFrequency3: number; // Hz
}

export interface WisdomResponse {
  answer: string;
  gematriaInsights: Array<{ term: string; value: number; explanation: string }>;
  scripturalConnection: string;
}
