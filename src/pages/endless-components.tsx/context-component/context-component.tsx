import { useCallback, useState } from 'react';
import { Trans } from 'react-i18next';
import PopoverMenu from '../../../components/popover-menu';
import useLangTranslation from '../../../custom-hooks/use-lang-translation';
import styles from './context-component.module.css';

const manualPages = ['manual.page1', 'manual.page2', 'manual.page3'] as const;
const manualId = 'endless-manual-popover';

const StoryContext = () => {
  const { t } = useLangTranslation('endlessGame');
  const [isOpen, setIsOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);

  const closeManual = useCallback(() => setIsOpen(false), []);
  const goToPreviousPage = () => {
    setCurrentPage((page) => Math.max(page - 1, 0));
  };
  const goToNextPage = () => {
    setCurrentPage((page) => Math.min(page + 1, manualPages.length - 1));
  };

  return (
    <PopoverMenu
      id={manualId}
      label={t('manual.title')}
      variant='manual'
      isOpen={isOpen}
      onClose={closeManual}
      trigger={
        <button
          className={styles.trigger}
          type='button'
          onClick={() => setIsOpen((wasOpen) => !wasOpen)}
          aria-controls={manualId}
          aria-expanded={isOpen}
        >
          {t('manual.trigger')}
        </button>
      }
    >
      <p className={styles.page} aria-live='polite'>
        <Trans
          t={t}
          i18nKey={manualPages[currentPage]}
          components={{
            strong: <strong />,
            accent: <span className={styles.accent} />,
            warning: <span className={styles.warning} />,
          }}
        />
      </p>
      <nav className={styles.pagination} aria-label={t('manual.pageNavigation')}>
        <button
          className={styles.pageButton}
          type='button'
          onClick={goToPreviousPage}
          disabled={currentPage === 0}
        >
          {t('manual.previousPage')}
        </button>
        <span className={styles.pageIndicator} aria-live='polite'>
          {t('manual.pageIndicator', {
            current: currentPage + 1,
            total: manualPages.length,
          })}
        </span>
        <button
          className={styles.pageButton}
          type='button'
          onClick={goToNextPage}
          disabled={currentPage === manualPages.length - 1}
        >
          {t('manual.nextPage')}
        </button>
      </nav>
    </PopoverMenu>
  );
};

export default StoryContext;
