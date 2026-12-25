import { Users } from 'lucide-react';
import * as locales from 'modules/entry/pages/EntryPage/locales';
import styles from './styles.module.css';

/**
 * Title of the entry page and what the game is about.
 *
 * @example States
 * ```tsx
 * <EntryIntro />
 * ```
 */
export default function EntryIntro() {
  return (
    <section className={styles.intro}>
      <div className={styles.eyes} aria-hidden="true">
        <span />
        <span />
      </div>
      <h1 className={styles.title} tabIndex={-1}>
        {locales.HERO_TITLE_FIRST_LINE}
        <br />
        {locales.HERO_TITLE_SECOND_LINE}
      </h1>
      <p className={styles.description}>
        {locales.HERO_DESCRIPTION_FIRST_LINE}
        <br />
        {locales.HERO_DESCRIPTION_SECOND_LINE}
      </p>
      <span className={styles.meta}>
        <Users size={18} aria-hidden="true" /> {locales.HERO_META}
      </span>
    </section>
  );
}
