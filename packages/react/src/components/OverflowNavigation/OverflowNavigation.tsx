import type { NavigationMenu as BaseNavigationMenu } from '@base-ui/react/navigation-menu';
import { useCallback, useEffect, useRef, useState } from 'react';
import { LuEllipsis } from 'react-icons/lu';
import { Button, LinkButton } from '../Button';
import { NavigationMenu } from '../NavigationMenu';
import styles from './OverflowNavigation.module.css';

export type OverflowNavigationItem = {
  href: string;
  label: string;
  target?: string;
  isCurrent?: boolean;
};

export type OverflowNavigationProps = {
  items: OverflowNavigationItem[];
};

const moreLabel = 'もっと見る';

const handleValueChange = (
  _value: unknown,
  eventDetails: BaseNavigationMenu.Root.ChangeEventDetails,
) => {
  // クリックで開閉するディスクロージャーとして扱うため、ホバーによる開閉を止める
  if (eventDetails.reason === 'trigger-hover') {
    eventDetails.cancel();
  }
};

export const OverflowNavigation = ({ items }: OverflowNavigationProps) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLDivElement>(null);
  const measureItemRefs = useRef<(HTMLElement | null)[]>([]);
  const measureTriggerRef = useRef<HTMLElement | null>(null);
  const [visibleCount, setVisibleCount] = useState<number | null>(null);

  const compute = useCallback(() => {
    const container = containerRef.current;
    const ghost = ghostRef.current;
    if (!container || !ghost) return;

    const containerWidth = container.offsetWidth;
    const triggerWidth = measureTriggerRef.current?.offsetWidth ?? 0;
    const gap = parseFloat(window.getComputedStyle(ghost).columnGap) || 0;

    const itemWidths = Array.from(
      { length: items.length },
      (_, i) => measureItemRefs.current[i]?.offsetWidth ?? 0,
    );

    const cumWidths: number[] = [];
    let total = 0;
    for (let i = 0; i < itemWidths.length; i++) {
      total += (i > 0 ? gap : 0) + itemWidths[i];
      cumWidths.push(total);
    }

    if (items.length === 0 || cumWidths[cumWidths.length - 1] <= containerWidth) {
      setVisibleCount(items.length);
      return;
    }

    for (let n = items.length - 1; n >= 0; n--) {
      const widthBeforeN = n > 0 ? cumWidths[n - 1] : 0;
      const widthWithTrigger = widthBeforeN + (n > 0 ? gap : 0) + triggerWidth;
      if (widthWithTrigger <= containerWidth) {
        setVisibleCount(n);
        return;
      }
    }

    setVisibleCount(0);
  }, [items]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const observer = new ResizeObserver(compute);
    observer.observe(container);
    compute();
    return () => observer.disconnect();
  }, [compute]);

  const isMeasured = visibleCount !== null;
  const visibleItems = isMeasured ? items.slice(0, visibleCount) : items;
  const hiddenItems = isMeasured ? items.slice(visibleCount) : [];
  const hasHidden = hiddenItems.length > 0;

  return (
    <NavigationMenu.Root
      ref={rootRef}
      render={<div />}
      className={styles.root}
      onValueChange={handleValueChange}
    >
      <div ref={containerRef} className={styles.container} data-measured={isMeasured || undefined}>
        <div ref={ghostRef} inert className={styles.ghost}>
          {items.map((item, i) => (
            <span
              key={item.href}
              ref={(el) => {
                measureItemRefs.current[i] = el;
              }}
            >
              <LinkButton href={item.href}>{item.label}</LinkButton>
            </span>
          ))}
          <span ref={measureTriggerRef}>
            <Button icon={<LuEllipsis size={18} />} aria-label={moreLabel} />
          </span>
        </div>

        <NavigationMenu.List>
          {visibleItems.map(({ href, label, target, isCurrent }) => (
            <NavigationMenu.Item key={href}>
              <NavigationMenu.Link
                active={isCurrent}
                render={
                  <LinkButton
                    href={href}
                    target={target}
                    appearance={isCurrent ? 'tinted' : 'text'}
                    color="primary"
                  >
                    {label}
                  </LinkButton>
                }
              />
            </NavigationMenu.Item>
          ))}
          {hasHidden && (
            <NavigationMenu.Item>
              <NavigationMenu.Trigger
                render={<Button icon={<LuEllipsis size={18} />} aria-label={moreLabel} />}
              />
              <NavigationMenu.Content>
                <ul className={styles.hiddenList}>
                  {hiddenItems.map(({ href, label, target, isCurrent }) => (
                    <li key={href}>
                      <NavigationMenu.Link
                        active={isCurrent}
                        render={
                          <LinkButton
                            href={href}
                            target={target}
                            width="full"
                            layout="space-between"
                            appearance="text"
                            shape="none"
                          >
                            {label}
                          </LinkButton>
                        }
                      />
                    </li>
                  ))}
                </ul>
              </NavigationMenu.Content>
            </NavigationMenu.Item>
          )}
        </NavigationMenu.List>
      </div>
      <NavigationMenu.Popup container={rootRef} side="bottom" align="end" render={<div />} />
    </NavigationMenu.Root>
  );
};
