import * as Lightbox from '@ramka/react/lightbox';
import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { gallery } from './galleries';
import { storedTheme } from './theme';
import './lightbox.css';

/** A 2x picture; `half`, its exact half size, is what screens under 1.5x get. */
export type Picture = { id: string; src: string; half?: string; alt: string; width: number; height: number };

/**
 * Opens the lightbox for a shot (a button with data-gallery). Loaded on the first click, so pages
 * ship no framework until then. Focus returns to the shot when it closes.
 */
export function open(shot: HTMLElement) {
  const id = shot.dataset.gallery!;
  const at = [...document.querySelectorAll(`[data-gallery="${id}"]`)].indexOf(shot);
  const { pictures, start } = gallery(id, at, storedTheme());
  const host = document.createElement('div');
  document.body.append(host);
  const root = createRoot(host);
  const close = () => {
    root.unmount();
    host.remove();
    shot.focus();
  };
  root.render(<Viewer pictures={pictures} start={start} onClosed={close} />);
}

/** A full-screen viewer for one figure's pictures. Each opens fitted to the screen and zooms to its native pixels. */
function Viewer({ pictures, start, onClosed }: { pictures: Picture[]; start: number; onClosed: () => void }) {
  const [isOpen, setOpen] = useState(false);
  useEffect(() => setOpen(true), []);
  const many = pictures.length > 1;
  const label = 'Image';
  return (
    <Lightbox.Root
      open={isOpen}
      onOpenChange={setOpen}
      onOpenChangeComplete={(now) => now || onClosed()}
      defaultValue={pictures[start].id}
      loop={many}
      viewTransition={false}
      finalFocus={false}
    >
      <Lightbox.Portal container={null}>
        <Lightbox.Backdrop className="lb-backdrop" />
        <Lightbox.Content className="lb" aria-label={label}>
          <Lightbox.Slides className="lb-slides" aria-label={label} aria-roledescription="carousel">
            {pictures.map((picture, i) => (
              <Lightbox.Slide key={picture.id} className="lb-slide">
                <Lightbox.Item
                  index={i}
                  itemId={picture.id}
                  caption={many ? `${picture.alt}, ${i + 1} of ${pictures.length}` : picture.alt}
                  aria-roledescription="slide"
                  aria-label={`${i + 1} of ${pictures.length}`}
                >
                  <NativeZoom picture={picture} />
                </Lightbox.Item>
              </Lightbox.Slide>
            ))}
          </Lightbox.Slides>
          <Lightbox.Caption className="lb-caption" />
          <Lightbox.Close className="lb-button close" aria-label="Close">
            ×
          </Lightbox.Close>
          {many && (
            <>
              <Lightbox.Previous className="lb-button prev" aria-label="Previous">
                ‹
              </Lightbox.Previous>
              <Lightbox.Next className="lb-button next" aria-label="Next">
                ›
              </Lightbox.Next>
            </>
          )}
        </Lightbox.Content>
      </Lightbox.Portal>
    </Lightbox.Root>
  );
}

/**
 * Pictures are 2x captures. At rest one fits the slide, at most at half its pixel size
 * (its size on a Retina screen); zooming in goes straight to one picture pixel per
 * screen pixel, so code text is never resampled.
 */
function NativeZoom({ picture }: { picture: Picture }) {
  const box = useRef<HTMLDivElement>(null);
  const [native, setNative] = useState(1);
  const half = picture.half && devicePixelRatio < 1.5;
  const pixels = half ? picture.width / 2 : picture.width;

  useEffect(() => {
    const el = box.current!;
    const measure = () => {
      const fit = Math.min(el.clientWidth, (el.clientHeight * picture.width) / picture.height, picture.width / 2);
      setNative(Math.max(1, pixels / devicePixelRatio / fit));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [picture, pixels]);

  return (
    <div className="lb-box" ref={box}>
      <Lightbox.Zoom className="lb-zoom" maxZoom={native} zoomStep={native}>
        <Lightbox.Media className="lb-media" width={picture.width} height={picture.height} style={{ maxWidth: picture.width / 2 }}>
          <img src={half ? picture.half : picture.src} alt={picture.alt} width={picture.width} height={picture.height} draggable={false} />
        </Lightbox.Media>
      </Lightbox.Zoom>
    </div>
  );
}
