import clsx from 'clsx';
import interactive from '../../styles/interactive.module.css';
import { FormattedDate } from '../FormattedDate';
import { Text } from '../Text';
import styles from './PageList.module.css';

export type PageListItem = {
  href: string;
  title: string;
  date?: string;
};

export type PageListProps = {
  items: PageListItem[];
  titleLineClamp?: number | false;
  dateFormat?: 'english' | 'numeric';
};

export const PageList = ({ items, titleLineClamp = false, dateFormat }: PageListProps) =>
  items.length === 0 ? null : (
    <ul className={styles.list}>
      {items.map((item) => (
        <li key={item.href}>
          <a
            href={item.href}
            className={clsx(interactive.root, interactive.colorPrimary, styles.link)}
          >
            <span className={styles.title}>
              <Text fontSize="m" lineHeight="normal" lineClamp={titleLineClamp}>
                {item.title}
              </Text>
            </span>
            {item.date && (
              <>
                <span className={styles.leader} aria-hidden="true" />
                <span className={styles.date}>
                  <Text fontSize="s" lineHeight="dense">
                    <FormattedDate date={item.date} format={dateFormat} />
                  </Text>
                </span>
              </>
            )}
          </a>
        </li>
      ))}
    </ul>
  );
