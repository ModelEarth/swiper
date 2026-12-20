import nasaFeed from "../assets/nasa/NasaFeed.json";
import { fetchApodImages } from "../../js/apod.js";

export const handleIframeInteraction = () => {
  document.querySelectorAll(".swiperSlide iframe").forEach((iframe) => {
    iframe.addEventListener("mouseenter", () => {
      iframe.style.pointerEvents = "auto";
    });
    iframe.addEventListener("mouseleave", () => {
      iframe.style.pointerEvents = "none";
    });
  });
};

export const allowedOrigins = [
  "https://model.earth",
  "https://raydendarkus.github.io",
  "https://hponukumati.github.io",
  "http://localhost:8887",
  "http://localhost:5173",
];

// Random APOD days from js/apod.js. Falls back to the static feed.
export const fetchNasaImages = async (count) => {
  const images = await fetchApodImages(count);
  return images.concat(nasaFeed.slice(0, count - images.length));
};

// Sends the centered slide's APOD day to the parent page, which shows it under the gallery.
export const postSlideInfo = (image) => {
  if (!image || window.parent === window) return;
  const { date, title, explanation, copyright, permalink, media_type, url } = image;
  window.parent.postMessage(
    { source: "nasa-swiper", date, title, explanation, copyright, permalink, media_type, url },
    window.location.origin
  );
};

// When the parent page asks for it with ?select=parent in the swiper's URL, clicking a slide sends it to the parent
// (action: "select") instead of opening the image in a new tab. /home/ shows it beside its "Ask an SI" prompt.
// Ctrl, Cmd, Shift and middle clicks still open the image. A side slide also slides to the center.
const selectInParent =
  window.parent !== window && new URLSearchParams(window.location.search).get("select") === "parent";
export const handleSlideClick = (event, image, index, swiper) => {
  if (!selectInParent || !image) return;
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  if (swiper && swiper.realIndex !== index) swiper.slideToLoop(index);
  const { date, title, explanation, copyright, permalink, media_type, url } = image;
  window.parent.postMessage(
    { source: "nasa-swiper", action: "select", date, title, explanation, copyright, permalink, media_type, url },
    window.location.origin
  );
};

// Steps the swiper from the parent's lightbox arrows ({ action: "stepSlide", step: 1 or -1 }).
// Sends the new slide in the same message as a slide click, so the lightbox shows it.
export const stepSlide = (swiper, images, step, source) => {
  if (!swiper || !images.length) return;
  const index = (swiper.realIndex + step + images.length) % images.length;
  const image = images[index];
  swiper.slideToLoop(index);
  window.parent.postMessage(
    {
      index: index + 1,
      url: image.url,
      title: image.title,
      explanation: image.explanation,
      mediaType: image.media_type,
      source,
    },
    "*"
  );
};
