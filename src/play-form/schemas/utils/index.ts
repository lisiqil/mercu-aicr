import { useEnvStore } from "@/store/env";

const { isWePlay } = useEnvStore.getState();

export function existOnlyInWePlay() {
  return isWePlay;
}
