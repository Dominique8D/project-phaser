import React from 'react';
import { useLanguage } from '../context/language-context';
import useLangTranslation from '../custom-hooks/use-lang-translation';
import { IconButton } from './icon-button';
import PopoverMenu from './popover-menu';
import styles from './lang-selector.module.css';

// Thanks SimplyLocalize
// https://simplelocalize.io/blog/posts/hosted-flag-icons/
const LANGUAGES = ['nl', 'gb'];
const LangSelector = () => {
  const [isOpen, setIsOpen] = React.useState(false);
  const { language, setLanguage } = useLanguage();
  const { t } = useLangTranslation('common');
  const flagUrl = `https://cdn.simplelocalize.io/public/v1/flags/${language}.svg`;
  const closeMenu = React.useCallback(() => setIsOpen(false), []);

  const handleLangChange = (selectedLang: string) => {
    setLanguage(selectedLang);
    setIsOpen(false);
  };

  return (
    <PopoverMenu
      id='language-menu'
      label={t('languageSelection')}
      variant='language'
      isOpen={isOpen}
      onClose={closeMenu}
      trigger={
        <IconButton
          onClick={() => setIsOpen((wasOpen) => !wasOpen)}
          label={t('languageSelection')}
          aria-controls='language-menu'
          aria-expanded={isOpen}
        >
          <img className={styles.currentFlag} src={flagUrl} alt='' />
        </IconButton>
      }
    >
          {LANGUAGES.map((option) => (
            <button
              className={styles.option}
              key={option}
              type='button'
              onClick={() => handleLangChange(option)}
              aria-current={language === option ? 'true' : undefined}
            >
              <img src={`https://cdn.simplelocalize.io/public/v1/flags/${option}.svg`} alt='' />
              <span>{t(option === 'nl' ? 'languageNl' : 'languageGb')}</span>
            </button>
          ))}
    </PopoverMenu>
  );
};

export default LangSelector;
