import type { MemoryPlaceCard } from "@/data/content/memory-places";
import { Button } from "@/components/ui";
import styles from "./experience-shell.module.css";

export type MemoriesViewProps = {
  places: readonly MemoryPlaceCard[];
  onBackToRoutine: () => void;
};

/**
 * Standalone Memories viewport rendered outside the 24-hour routine timeline.
 * Intentionally has NO 3D model, NO plinth, and NO time slot — displays a calm
 * responsive grid of place cards ready for owner-supplied photos & captions.
 */
export function MemoriesView({ places, onBackToRoutine }: MemoriesViewProps) {
  return (
    <main id="memories-content" className={styles.memoriesViewport}>
      <div className={styles.memoriesInner}>
        <div className={styles.memoriesHeader}>
          <div>
            <p className={styles.memoriesEyebrow}>Outside the daily routine</p>
            <h2 className={styles.memoriesTitle}>Memories</h2>
            <p className={styles.memoriesIntro}>
              A quiet collection of places worth keeping. Each card will display
              your photograph and note once owner-approved media is added.
            </p>
          </div>
          <Button variant="secondary" size="compact" onClick={onBackToRoutine}>
            Back to routine
          </Button>
        </div>

        <ul className={styles.memoriesGrid}>
          {places.map((place, index) => (
            <li key={place.id} className={styles.memoryCard}>
              <div className={styles.memoryMediaSlot}>
                {place.imageSrc ? (
                  // Owner-supplied local photography renders cleanly once added
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={place.imageSrc}
                    alt={place.imageAlt ?? place.title}
                    className={styles.memoryImage}
                  />
                ) : (
                  <span className={styles.memoryMediaPlaceholder}>
                    {String(index + 1).padStart(2, "0")} · Photo pending
                  </span>
                )}
              </div>
              <div className={styles.memoryBody}>
                <p className={styles.memoryRegion}>{place.regionLabel}</p>
                <h3 className={styles.memoryTitle}>{place.title}</h3>
                <p className={styles.memoryCaption}>{place.caption}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
