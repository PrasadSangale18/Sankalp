import {
  PRODUCTIVITY_METHODS,
  REGISTERED_UTILITY_IDS,
} from '../components/productivity/productivityMethodsData';

/** Single source of truth for registered utility & framework counts (never hardcoded). */
export const REGISTERED_UTILITIES_COUNT = REGISTERED_UTILITY_IDS.length;
export const DECISION_FRAMEWORKS_COUNT = PRODUCTIVITY_METHODS.length;

export const REGISTERED_UTILITIES_LABEL = `${REGISTERED_UTILITIES_COUNT} registered interactive utilities`;
export const DECISION_FRAMEWORKS_LABEL = `${DECISION_FRAMEWORKS_COUNT} decision frameworks`;
