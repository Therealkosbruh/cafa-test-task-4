'use client';

import { CheckCircle2, ExternalLink, ShieldAlert } from 'lucide-react';
import { useState } from 'react';
import type { ScientificSource } from '@/entities/animal/model/types';
import { useVerifySourceQuery } from '@/features/source-verification/api/useVerifySourceQuery';
import styles from '@/features/source-verification/ui/SourceBadge.module.scss';
import type { Dictionary } from '@/shared/lib/i18n';

interface SourceBadgeProps {
  dict: Dictionary;
  source: ScientificSource;
}

export function SourceBadge({ dict, source }: SourceBadgeProps) {
  const [shouldVerify, setShouldVerify] = useState(false);
  const { data, isFetching, isError } = useVerifySourceQuery(source.doi, shouldVerify);

  return (
    <article className={styles.card}>
      <div className={styles.top}>
        <div>
          <div className={styles.title}>{source.title}</div>
          <div className={styles.meta}>
            {source.authors} ({source.year}) · {source.journal} · DOI: {source.doi}
          </div>
        </div>
      </div>

      <p className={styles.summary}>{source.summary}</p>
      <p className={styles.limit}>
        {dict.source.limitationPrefix} {source.limitations}
      </p>

      <div className={styles.actions}>
        <a href={source.url} target="_blank" rel="noopener noreferrer">
          {dict.source.openDoi} <ExternalLink size={12} aria-hidden="true" />
        </a>

        {!shouldVerify && (
          <button
            type="button"
            className={styles.verifyBtn}
            onClick={() => setShouldVerify(true)}
          >
            {dict.source.verifyBtn}
          </button>
        )}

        {isFetching && <span className={styles.meta}>{dict.source.checking}</span>}

        {data?.verified && (
          <span className={styles.statusOk}>
            <CheckCircle2 size={13} aria-hidden="true" /> {dict.source.verified} ({data.provider}
            {data.citationCount !== undefined
              ? `, ${dict.source.citations}: ${data.citationCount}`
              : ''}
            )
          </span>
        )}

        {(isError || (data && !data.verified)) && (
          <span className={styles.statusWarn}>
            <ShieldAlert size={13} aria-hidden="true" /> {dict.source.fallback}
          </span>
        )}
      </div>
    </article>
  );
}
