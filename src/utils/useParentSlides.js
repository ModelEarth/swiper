import { useEffect, useRef } from "react";
import { allowedOrigins } from "./utils";

// Lets the page that frames the strip (feed) replace its pictures: { action: "setImages", images }.
// Tells the parent when it is ready to receive them. Standalone, with no parent, it does nothing.
// The returned ref is true once the parent sent a list, so a late fetch of our own pictures can't overwrite it.
export const useParentSlides = (source, setImages) => {
  const fromParent = useRef(false);

  useEffect(() => {
    const handleMessage = (event) => {
      const { action, images } = event.data || {};
      if (!allowedOrigins.includes(event.origin) || action !== "setImages") return;
      if (!Array.isArray(images) || images.length === 0) return;
      fromParent.current = true;
      setImages(images);
    };
    window.addEventListener("message", handleMessage);
    if (window.parent !== window) window.parent.postMessage({ action: "ready", source }, "*");
    return () => window.removeEventListener("message", handleMessage);
  }, [source, setImages]);

  return fromParent;
};

// Swiper reads loop mode only when it mounts, so a new list needs a new key.
export const slidesKey = (images) => images.map((image) => image.url).join("|");
