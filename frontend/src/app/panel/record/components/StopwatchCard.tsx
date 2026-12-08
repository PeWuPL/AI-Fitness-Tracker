'use client';

import { t } from '@/i18n';
import { formatStopwatch } from '@/lib/format';

type StopwatchCardProps = {
  elapsedSeconds: number;
  running: boolean;
  onToggle: () => void;
  onReset: () => void;
  onApplyTime: () => void;
};

export default function StopwatchCard({
  elapsedSeconds,
  running,
  onToggle,
  onReset,
  onApplyTime,
}: StopwatchCardProps) {
  return (
    <section className="card card-body border-primary" aria-label={t('record.stopwatchTitle')}>
      <div className="text-center mb-3">
        <div className="small text-secondary text-uppercase">{t('record.stopwatchTitle')}</div>
        <div className="display-6 fw-bold font-monospace mt-1">
          {formatStopwatch(elapsedSeconds)}
        </div>
      </div>
      <div className="d-flex flex-wrap gap-2">
        <button
          type="button"
          className={`btn flex-fill ${running ? 'btn-outline-danger' : 'btn-primary'}`}
          onClick={onToggle}
        >
          {running ? t('record.stopwatchPause') : t('record.stopwatchStart')}
        </button>
        <button
          type="button"
          className="btn btn-outline-secondary"
          onClick={onReset}
          disabled={elapsedSeconds === 0 && !running}
        >
          {t('record.stopwatchReset')}
        </button>
        {elapsedSeconds > 0 && (
          <button type="button" className="btn btn-outline-primary w-100" onClick={onApplyTime}>
            {t('record.stopwatchUseTime')}
          </button>
        )}
      </div>
      <p className="small text-secondary text-center mt-2 mb-0">{t('record.stopwatchNote')}</p>
    </section>
  );
}
