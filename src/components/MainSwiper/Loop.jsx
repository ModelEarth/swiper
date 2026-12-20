import { useState, useEffect } from "react";
import SwiperLoop from "../SwiperLoop/SwiperLoop";
import { fetchNasaImages } from "../../utils/utils";
import { useParentSlides, slidesKey } from "../../utils/useParentSlides";

export default function Loop() {
  const [images, setImages] = useState([]);
  const fromParent = useParentSlides("loop", setImages);

  useEffect(() => {
    // api_key = 7BdaDaLN7EHQyb8Db3NDkE1dPSniiIG2oE0wvt64
    fetchNasaImages(18).then((nasaImages) => {
      if (!fromParent.current) setImages(nasaImages);
    });
  }, []);

  return (
    <div>
      {/* Wait for images so Swiper starts in loop mode, centered on the first slide */}
      {images.length > 0 && <SwiperLoop key={slidesKey(images)} images={images} />}
    </div>
  );
}
