import { create } from "zustand";

interface UiState {
  studyJump: number | null;         // 请求跳转到研读页某 PDF 页
  requestStudy: (pdfPage: number) => void;
  consumeStudy: () => number | null;
  gotoStudy: (() => void) | null;   // App 注入：切到研读页
  setGotoStudy: (fn: () => void) => void;
}

export const useUiStore = create<UiState>((set, get) => ({
  studyJump: null,
  requestStudy: (pdfPage) => {
    set({ studyJump: pdfPage });
    get().gotoStudy?.();
  },
  consumeStudy: () => {
    const p = get().studyJump;
    if (p !== null) set({ studyJump: null });
    return p;
  },
  gotoStudy: null,
  setGotoStudy: (fn) => set({ gotoStudy: fn }),
}));
