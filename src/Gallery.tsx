import * as Lightbox from '@ramka/react/lightbox';
import { useEffect, useState, useSyncExternalStore, type ReactNode } from 'react';
import { storedTheme, type Theme } from './theme';
import './lightbox.css';

/** A picture in the lightbox: a 2x capture, and `half`, its exact half size, for screens under 1.5x. */
export type Picture = { id: string; src: string; half?: string; alt: string; width: number; height: number };

/**
 * One figure's lightbox, in Ramka's documented shape (ramka.dev/docs/lightbox/composition):
 * the figure's shots are its Triggers, and the viewer is Slides of Item, Zoom and Media.
 * `pictures` is what the viewer shows in the reader's theme. `morphTo="origin"` is for a
 * shot that opens a whole set of pictures (a home card opens all eight themes).
 */
export function Gallery({
  label,
  pictures,
  morphTo,
  children,
}: {
  label: string;
  pictures: (theme: Theme) => Picture[];
  morphTo?: 'origin';
  children: ReactNode;
}) {
  const shown = pictures(useTheme());
  const [value, setValue] = useState(shown[0].id);
  // The active picture is controlled (docs/lightbox/state-lifecycle), so a step with the buttons or
  // keys can crossfade: the new picture fades in over the old one in place, since the differences
  // between pictures are small. Swipes stay Ramka's own scroll. itemIds (docs/lightbox/api, Root)
  // lets a Trigger find its Item before the viewer's Items mount.
  const change = (next: string, { source }: { source: string }) =>
    source === 'button' || source === 'keyboard' ? crossfade(() => setValue(next)) : setValue(next);
  return (
    <Lightbox.Root loop morphTo={morphTo} itemIds={shown.map((p) => p.id)} value={value} onValueChange={change}>
      {children}
      <Viewer label={label} pictures={shown} />
    </Lightbox.Root>
  );
}

/**
 * The viewer. Each picture rests at most at its native size and zooms with Ramka's own Zoom up to
 * one image pixel per screen pixel, set with Zoom's maxZoom (docs/lightbox/api, Zoom). Ramka's
 * automatic maximum is at least 2x, which would enlarge a picture already shown at full size, so
 * the viewer measures its slide box to work out each picture's own maximum.
 */
function Viewer({ label, pictures }: { label: string; pictures: Picture[] }) {
  const many = pictures.length > 1;
  const [slides, setSlides] = useState<HTMLDivElement | null>(null);
  const [box, setBox] = useState<[number, number]>([1, 1]);
  useEffect(() => {
    const slide = slides?.querySelector<HTMLElement>('[data-ramka-slide]');
    if (!slide) return;
    const observer = new ResizeObserver(([entry]) => setBox([entry.contentRect.width, entry.contentRect.height]));
    observer.observe(slide);
    return () => observer.disconnect();
  }, [slides]);
  return (
    <Lightbox.Portal>
      <Lightbox.Backdrop className="lb-backdrop" />
      <Lightbox.Content className="lb" aria-label={label}>
        <Lightbox.Slides ref={setSlides} className="lb-slides" aria-label={label} aria-roledescription="carousel">
          {pictures.map((picture, i) => (
            <Lightbox.Slide key={picture.id} className="lb-slide">
              <Lightbox.Item
                index={i}
                itemId={picture.id}
                caption={picture.alt}
                aria-roledescription="slide"
                aria-label={`${i + 1} of ${pictures.length}`}
              >
                <Native picture={picture} box={box} />
              </Lightbox.Item>
            </Lightbox.Slide>
          ))}
        </Lightbox.Slides>
        {many && <Lightbox.Counter className="lb-counter" />}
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
  );
}

/**
 * Runs `update` inside a View Transition of the whole window, timed by lightbox.css under
 * data-vt=slide, once the new picture is laid out. Without View Transitions, or with reduced
 * motion, it just updates. A step during a crossfade cuts it short instead of queueing.
 */
let latest: ViewTransition | undefined;
function crossfade(update: () => void) {
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion:reduce)').matches) return update();
  const root = document.documentElement;
  root.dataset.vt = 'slide';
  const transition = document.startViewTransition(async () => {
    update();
    await new Promise((done) => setTimeout(done));
  });
  latest = transition;
  transition.finished.finally(() => {
    if (latest === transition) delete root.dataset.vt;
  });
}

/**
 * A picture at rest, fitted to the slide box but never above one image pixel per screen pixel,
 * and Zoom's maximum, which brings it to exactly that. 1x screens get the exact half.
 *
 * Once the slide box is measured, the img is laid out at its native size and scaled down to fit,
 * and the active slide's img gets its own layer (lightbox.css). Zoom keeps its wrapper on a layer
 * (will-change), which Safari, and Chrome too, draws once at its resting size and then only
 * scales as the zoom grows, so a picture laid out at the fitted size went soft when zoomed in,
 * worst on iPhone. Laid out at native size, the img's layer holds every image pixel, and
 * zooming in moves its scale back toward 1.
 */
function Native({ picture, box: [boxWidth, boxHeight] }: { picture: Picture; box: [number, number] }) {
  const dpr = devicePixelRatio;
  const half = picture.half && dpr < 1.5;
  const native = (half ? picture.width / 2 : picture.width) / dpr;
  const fitted = Math.min(native, boxWidth, (boxHeight * picture.width) / picture.height);
  const measured = boxWidth > 1;
  const scaled: React.CSSProperties | undefined = measured
    ? { width: native, height: (native * picture.height) / picture.width, transform: `scale(${fitted / native})` }
    : undefined;
  return (
    <Lightbox.Zoom className="lb-zoom" maxZoom={Math.max(1, native / fitted)}>
      <Lightbox.Media className="lb-media" width={picture.width} height={picture.height} style={{ maxWidth: native }}>
        <img
          className={measured ? 'native' : undefined}
          style={scaled}
          src={half ? picture.half : picture.src}
          alt={picture.alt}
          width={picture.width}
          height={picture.height}
          draggable={false}
        />
      </Lightbox.Media>
    </Lightbox.Zoom>
  );
}

/** The reader's theme, following the picker and the system's mode. Prerendering sees Poster light. */
export function useTheme(): Theme {
  const key = useSyncExternalStore(subscribe, themeKey, () => 'poster-light');
  const [accent, mode] = key.split('-') as [Theme['accent'], Theme['mode']];
  return { accent, mode };
}

function themeKey() {
  if (typeof document === 'undefined') return 'poster-light';
  const { accent, mode } = storedTheme();
  return `${accent}-${mode}`;
}

function subscribe(changed: () => void) {
  const dark = matchMedia('(prefers-color-scheme:dark)');
  document.addEventListener('change', changed);
  dark.addEventListener('change', changed);
  return () => {
    document.removeEventListener('change', changed);
    dark.removeEventListener('change', changed);
  };
}

/**
 * A shot on the page: a Trigger around the page's own picture, whose img bridges the morph.
 * The theme script swaps the picture's files when the reader changes theme.
 */
export function Shot({
  itemId,
  className = 'shot',
  style,
  label,
  crossfade,
  children,
}: {
  itemId: string;
  className?: string;
  style?: React.CSSProperties;
  label?: string;
  crossfade?: 'both';
  children?: (imageRef: React.Ref<HTMLImageElement>) => ReactNode;
}) {
  return (
    <Lightbox.Trigger itemId={itemId} className={className} style={style} aria-label={label} crossfade={crossfade}>
      {children ? ({ imageRef }) => children(imageRef) : undefined}
    </Lightbox.Trigger>
  );
}

/** A shot that opens at the reader's theme, among all eight. */
export function ThemeShot({ children }: { children: (imageRef: React.Ref<HTMLImageElement>) => ReactNode }) {
  const { accent, mode } = useTheme();
  return <Shot itemId={`${accent}-${mode}`}>{children}</Shot>;
}
