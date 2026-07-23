export const REGION_LABEL: RegionMap<string> = {
  HW: '会玩',
  C: '华语服',
  T: '泰服',
  M: '马尼服',
  P: '菲律宾服',
  V: '越南服',
  U: '美服',
  B: '葡语服',
  S: '西语服',
  F: '法语服',
  R: '俄语服',
  J: '日服',
  K: '韩服',
  A: '阿语服',
  Q: '土语服',
  I: '印度服',
  O: 'JK服',
  N: '巴基斯坦服',
  GLOBAL: '全球'
}

export const REGION_DESC_PREFIX: RegionMap<string> = {
  HW: '触发',
  C: '觸發',
  T: 'แตกได้รับ',
  M: 'membuka',
  P: 'Trigger',
  V: ' Nhận được ',
  U: 'Trigger',
  J: '',
  K: '',
  A: 'إطلاق',
  O: '',
  Q: 'Tetikle ',
  R: 'Случайная замена на ',
  B: 'Trigger',
  I: 'Trigger',
  S: 'Trigger',
  F: '',
  N: '',
  GLOBAL: ''
}

// 各区服的默认语言
export const REGION_DEFAULT_LANG: RegionMap<string> = {
  HW: 'zh_hans',
  C: 'zh_tw',
  U: 'en',
  J: 'ja',
  A: 'ar',
  O: 'ar',
  K: 'ko',
  T: 'th',
  M: 'ms',
  P: 'en',
  V: 'vie',
  Q: 'tr',
  R: 'ru',
  B: 'pt',
  I: 'hi',
  S: 'es',
  F: 'fr',
  N: 'en',
  GLOBAL: 'zh_hans'
}

// 各区服时区（城市）
export const REGION_TIME_ZONE: RegionMap<string> = {
  HW: 'Asia/Shanghai',
  C: 'Asia/Shanghai',
  U: 'America/Los_Angeles',
  J: 'Asia/Tokyo',
  A: 'Asia/Riyadh',
  O: 'Asia/Riyadh',
  K: 'Asia/Tokyo',
  T: 'Asia/Bangkok',
  M: 'Asia/Shanghai',
  P: 'Asia/Shanghai',
  V: 'Asia/Bangkok',
  Q: 'Asia/Riyadh',
  R: 'Asia/Riyadh',
  B: 'America/Sao_Paulo',
  I: 'Asia/Kolkata',
  S: 'America/Mexico_City',
  F: 'Europe/Paris',
  N: 'Asia/Karachi',
  GLOBAL: 'Asia/Shanghai'
}

export const REGION_GMT_LABEL: RegionMap<string> = {
  HW: '',
  C: 'GMT+8',
  U: 'PT',
  J: 'GMT+9',
  A: 'GMT+3',
  O: 'GMT+3',
  K: 'GMT+9',
  T: 'GMT+7',
  M: 'GMT+8',
  P: 'GMT+8',
  V: 'GMT+7',
  Q: 'GMT+3',
  R: 'GMT+3',
  B: 'GMT-3',
  I: 'GMT+5.5',
  S: 'GMT-6',
  F: 'GMT+1',
  N: 'GMT+5',
  GLOBAL: ''
}

// 各区服默认语言对应的文案
export const LANG_CODE_TO_LABEL = {
  'zh-Hans': '简体中文',
  'zh-TW': '繁体中文',
  en: '英语',
  ja: '日语',
  ar: '阿语',
  ko: '韩语',
  th: '泰语',
  ms: '马来语',
  id: '印尼语',
  vi: '越南语',
  tr: '土耳其语',
  ru: '俄语',
  pt: '葡语',
  hi: '印地语',
  es: '西班牙语',
  fr: '法语',
  ur: '乌尔都语',
  GLOBAL: '简体中文'
}

// 各区服区域
export const REGION_AREA: RegionMap<string> = {
  HW: '',
  C: 'sgp',
  U: 'sv',
  J: 'tky',
  A: 'fra',
  O: 'jackaroo',
  K: 'sel',
  T: 'bkk',
  M: 'mas',
  P: 'phl',
  V: 'vnm',
  Q: 'tur',
  R: 'rus',
  B: 'br',
  I: 'in',
  S: 'va',
  F: 'fr',
  N: 'pk',
  GLOBAL: ''
}

export const REGIONS = Object.keys(REGION_LABEL)

export const SOUTH_EAST_REGION = ['C', 'J', 'K']

/** 获取区服展示名 */
export const getRegionLabel = (region?: string) => {
  if (!region) return REGION_LABEL.HW
  return REGION_LABEL[region as RegionList] || region
}

/** 判断是否为合法区服编码 */
export const isValidRegion = (region: string): region is RegionList => {
  return REGIONS.includes(region.toLowerCase())
}
