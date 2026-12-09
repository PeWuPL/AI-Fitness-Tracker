'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import { useSelectedLayoutSegment } from 'next/navigation';
import { t, type TranslationKey } from '@/i18n';
import styles from './panel.module.css';

type TabItem = {
  href: string;
  segment: string | null;
  childSegments?: readonly string[];
  label: TranslationKey;
  icon: ReactNode;
};

const tabs: readonly TabItem[] = [
  {
    href: '/panel',
    segment: null,
    label: 'nav.activity',
    icon: (
      <>
        <path d="M3.5 10.5 12 3.5l8.5 7" />
        <path d="M5.5 9.5V19a1.5 1.5 0 0 0 1.5 1.5h10a1.5 1.5 0 0 0 1.5-1.5V9.5" />
        <path d="M9.5 20.5v-5.5a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v5.5" />
      </>
    ),
  },
  {
    href: '/panel/record',
    segment: 'record',
    label: 'nav.record',
    icon: (
      <>
        <circle cx="12" cy="12" r="8.5" />
        <circle cx="12" cy="12" r="3.5" fill="currentColor" stroke="none" />
      </>
    ),
  },
  {
    href: '/panel/about',
    segment: 'about',
    childSegments: ['exercise-types'],
    label: 'nav.about',
    icon: (
      <>
        <circle cx="12" cy="8" r="3.75" />
        <path d="M4.75 19.5a7.25 7.25 0 0 1 14.5 0" />
      </>
    ),
  },
];

export default function PanelNavigation() {
  const activeSegment = useSelectedLayoutSegment();

  return (
    <nav aria-label={t('nav.label')} className={styles.navigation}>
      <div className={styles.tabs}>
        {tabs.map(({ href, segment, childSegments, label, icon }) => {
          const isExact = activeSegment === segment;
          const isSectionActive =
            isExact || (activeSegment !== null && Boolean(childSegments?.includes(activeSegment)));

          return (
            <Link
              key={href}
              href={href}
              aria-current={isExact ? 'page' : undefined}
              data-active={isSectionActive ? 'true' : undefined}
              className={styles.tab}
            >
              <span aria-hidden="true" className={styles.iconBadge}>
                <svg
                  viewBox="0 0 24 24"
                  width="20"
                  height="20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className={styles.icon}
                >
                  {icon}
                </svg>
              </span>
              <span className={styles.label}>{t(label)}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
