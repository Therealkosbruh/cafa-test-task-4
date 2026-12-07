'use client';

import type { SpeciesId, SpeciesProfile } from '@/entities/animal/model/types';
import { SpeciesSelector } from '@/features/species-selector/ui/SpeciesSelector';
import type { Dictionary } from '@/shared/lib/i18n';
import styles from '@/widgets/translator-workspace/ui/TranslatorWorkspace.module.scss';

interface SelectSpeciesStepProps {
  speciesList: readonly SpeciesProfile[];
  dict: Dictionary;
  onSelect: (speciesId: SpeciesId) => void;
}

export function SelectSpeciesStep({
  speciesList,
  dict,
  onSelect,
}: SelectSpeciesStepProps) {
  return (
    <>
      <section className={styles.hero}>
        <h1 className={styles.title}>{dict.app.title}</h1>
        <p className={styles.subtitle}>{dict.app.subtitle}</p>
      </section>

      <section className={styles.stepWrap} aria-label={dict.steps.selectSpecies}>
        <SpeciesSelector speciesList={speciesList} dict={dict} onSelect={onSelect} />
      </section>
    </>
  );
}
