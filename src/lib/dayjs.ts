import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";
import isSameOrAfter from "dayjs/plugin/isSameOrAfter";
import isSameOrBefore from "dayjs/plugin/isSameOrBefore";
import duration from "dayjs/plugin/duration";

dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.extend(isSameOrAfter);
dayjs.extend(isSameOrBefore);
dayjs.extend(duration);

/** 统一日期时间展示格式 */
export const formatDateTime = (value?: string | number | Date, template = "YYYY-MM-DD HH:mm:ss") => {
  if (!value) return "-";
  return dayjs(value).format(template);
};

/** 判断目标时间是否已过期 */
export const isExpired = (target: string | number | Date) => {
  return dayjs().isBefore(dayjs(target));
};

/** 计算两个时间相差的秒数 */
export const diffSeconds = (start: string | number | Date, end: string | number | Date) => {
  return dayjs(end).diff(dayjs(start), "second");
};

export default dayjs;
