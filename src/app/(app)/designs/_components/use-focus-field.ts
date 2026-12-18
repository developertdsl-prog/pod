"use client";

import { useCallback } from "react";

/**
 * Ref for a field that should get focus when a pop-up opens.
 * The shared Modal focuses its panel after mounting, which wins over `autoFocus`, so focus the field one frame later.
 */
export function useFocusField<T extends HTMLInputElement | HTMLTextAreaElement>(select = true) {
  return useCallback(
    (el: T | null) => {
      if (!el) return;
      requestAnimationFrame(() => {
        el.focus();
        if (select) el.select();
      });
    },
    [select],
  );
}
