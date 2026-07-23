interface Window {
  MICRO_MODE: boolean;
}

type RegionMap<T = string> = {
  HW: T;
  C: T;
  U: T;
  J: T;
  A: T;
  K: T;
  T: T;
  M: T;
  P: T;
  V: T;
  Q: T;
  R: T;
  B: T;
  I: T;
  S: T;
  O: T;
  F: T;
  N: T;
  GLOBAL: T;
};

type RegionList = keyof RegionMap;

// ------------------------------ Type Tools ------------------------------
type RemoveNill<T> = T extends undefined | null ? never : T;

type ValueOf<T> = T[keyof T];
