import type { PropertyStatus, PropertyType } from '../types';

/** Feature keys the search understands. Each is checked against the listing's own text/fields. */
export const FEATURE_KEYS = [
  'elevator',
  'garage',
  'parking',
  'balcony',
  'terrace',
  'yard',
  'furnished',
  'newBuild',
  'notGroundFloor',
  'highFloor',
] as const;
export type FeatureKey = (typeof FEATURE_KEYS)[number];

export const FEATURE_LABEL: Record<FeatureKey, string> = {
  elevator: 'lift',
  garage: 'garaža',
  parking: 'parking',
  balcony: 'balkon',
  terrace: 'terasa',
  yard: 'dvorište / bašta',
  furnished: 'namješten',
  newBuild: 'novogradnja',
  notGroundFloor: 'nije u prizemlju',
  highFloor: 'viši sprat',
};

/** Rooms preset used by the questionnaire (exact count, except 5 = "5+") */
export type RoomsChoice = 'studio' | 1 | 2 | 3 | 4 | 5;

/** Structured, validated search parameters. Shared by the questionnaire, the chat and the AI endpoint. */
export interface Criteria {
  status?: PropertyStatus;
  minPrice?: number;
  maxPrice?: number;
  /** Location names as known to the catalogue (municipality or neighbourhood), e.g. "Ilidža", "Grbavica" */
  locations?: string[];
  types?: PropertyType[];
  rooms?: RoomsChoice[];
  minArea?: number;
  maxArea?: number;
  minBedrooms?: number;
  minBaths?: number;
  /** true = required, false = must not have (only meaningful for furnished) */
  features?: Partial<Record<FeatureKey, boolean>>;
}

export const isEmptyCriteria = (c: Criteria) =>
  !c.status &&
  c.minPrice == null &&
  c.maxPrice == null &&
  !c.locations?.length &&
  !c.types?.length &&
  !c.rooms?.length &&
  c.minArea == null &&
  c.maxArea == null &&
  c.minBedrooms == null &&
  c.minBaths == null &&
  !Object.keys(c.features ?? {}).length;
