import {
  REGION_DEFAULT_LANG,
  REGIONS,
  SOUTH_EAST_REGION,
  isValidRegion,
} from "@/const/region";
import { create } from "zustand";

interface State {
  appId?: number;
  region: RegionList;
  actId: number;
  baseName: string;
  isIframe: boolean;
  currentLang: string;
  isWePlay: boolean;
  isSouthEaseRegion: boolean;
  isHW: boolean;
}

export const useEnvStore = create<State>(() => {
  let baseName = window.location.pathname.split("/")[1];
  baseName = REGIONS.includes(baseName) ? baseName : "";

  const urlSearchParams = new URLSearchParams(window.location.search);
  const region = (baseName ||
    urlSearchParams.get("region") ||
    "HW") as RegionList;
  // FIXME 这里 actId 的获取方式局限性较大，避免使用，后续需要优化
  const actId = urlSearchParams.get("actId") || 0;
  const isWePlay = region !== "HW";
  const isHW = region === "HW";

  return {
    appId: isWePlay ? undefined : 2,
    region,
    actId: Number(actId),
    baseName: baseName || region,
    isIframe: window.self !== window.top,
    currentLang: REGION_DEFAULT_LANG[region],
    isWePlay,
    isSouthEaseRegion: SOUTH_EAST_REGION.includes(region),
    isHW,
  };
});

/** 切换当前区服并同步相关派生字段 */
export const switchRegion = (region: string) => {
  if (!isValidRegion(region)) return false;

  const isWePlay = region !== "HW";
  useEnvStore.setState({
    region,
    baseName: region,
    currentLang: REGION_DEFAULT_LANG[region],
    isWePlay,
    isHW: region === "HW",
    isSouthEaseRegion: SOUTH_EAST_REGION.includes(region),
    appId: isWePlay ? undefined : 2,
  });
  return true;
};
