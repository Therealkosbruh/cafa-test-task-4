'use client';

import Image from 'next/image';
import type { SpeciesId, SpeciesProfile } from '@/entities/animal/model/types';
import styles from '@/features/species-selector/ui/SpeciesSelector.module.scss';
import type { Dictionary } from '@/shared/lib/i18n';

const SPECIES_ICON_MAP: Record<SpeciesId, string> = {
  cat: '/icons/cat.svg',
  dog: '/icons/dog.svg',
  dolphin: '/icons/dolphin.svg',
  raven: '/icons/raven.svg',
};

interface SpeciesSelectorProps {
  speciesList: readonly SpeciesProfile[];
  dict: Dictionary;
  onSelect: (speciesId: SpeciesId) => void;
}

export function SpeciesSelector({
  speciesList,
  dict,
  onSelect,
}: SpeciesSelectorProps) {
  return (
    <div className={styles.grid} role="list" aria-label={dict.steps.selectSpecies}>
      {speciesList.map((species) => {
        const translated = dict.species[species.id];
        return (
          <button
            key={species.id}
            type="button"
            role="listitem"
            className={styles.card}
            onClick={() => onSelect(species.id)}
          >
            <div className={styles.topRow}>
              <div className={styles.iconWrap}>
                <Image
                  src={SPECIES_ICON_MAP[species.id]}
                  alt={translated.name}
                  width={34}
                  height={34}
                  priority
                />
              </div>
              <div className={styles.titles}>
                <span className={styles.name}>{translated.name}</span>
                <span className={styles.latin}>{species.scientificName}</span>
              </div>
            </div>
            <p className={styles.desc}>{translated.shortDescription}</p>
          </button>
        );
      })}
    </div>
  );
}
