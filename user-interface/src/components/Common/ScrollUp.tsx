"use client";

import { useEffect } from "react";

export default function ScrollUp() {
  // Use a block body so nothing is returned. With a concise arrow body the
  // effect implicitly returns whatever scrollTo() gives back, which React
  // then tries to call as a cleanup function.
  useEffect(() => {
    window.document.scrollingElement?.scrollTo(0, 0);
  }, []);

  return null;
}
