/**
 * 教程系统预留（F8，暂不实现）。
 *
 * 未来实现约定：
 * 1. 所有可交互区域已带 data-tour-id 属性（稳定命名，如 "input-datetime"）
 * 2. 教程脚本为 JSON 步骤序列 [{ tourId, textKey, placement }]，文案走 i18n key
 * 3. 本 Provider 将负责高亮遮罩 + 气泡渲染 + 步骤状态机；当前为 no-op 透传
 */
import { createContext, useContext, type ReactNode } from "react";

export interface TourStep {
  tourId: string;
  textKey: string;
  placement?: "top" | "bottom" | "left" | "right";
}

interface TourApi {
  start: (steps: TourStep[]) => void;
  stop: () => void;
  active: boolean;
}

const noop: TourApi = { start: () => undefined, stop: () => undefined, active: false };
const TourContext = createContext<TourApi>(noop);

export function TourProvider({ children }: { children: ReactNode }) {
  return <TourContext.Provider value={noop}>{children}</TourContext.Provider>;
}

export function useTour(): TourApi {
  return useContext(TourContext);
}
