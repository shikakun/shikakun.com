import clsx from 'clsx';
import type { ReactNode } from 'react';
import { type ButtonLayout, bodyLayoutClassMap, contentClassNames } from './buttonClassNames';

interface ButtonContentProps {
  readonly icon?: ReactNode;
  readonly leadingIcon?: ReactNode;
  readonly trailingIcon?: ReactNode;
  readonly layout?: ButtonLayout;
  readonly children?: ReactNode;
}

export const ButtonContent = ({
  icon,
  leadingIcon,
  trailingIcon,
  layout = 'center',
  children,
}: ButtonContentProps) => {
  if (icon) {
    return <span className={contentClassNames.visual}>{icon}</span>;
  }

  return (
    <>
      <span className={clsx(contentClassNames.body, bodyLayoutClassMap[layout])}>
        {leadingIcon ? (
          <span className={contentClassNames.visual} aria-hidden="true">
            {leadingIcon}
          </span>
        ) : null}
        <span className={contentClassNames.label}>{children}</span>
      </span>
      {trailingIcon ? (
        <span className={contentClassNames.visual} aria-hidden="true">
          {trailingIcon}
        </span>
      ) : null}
    </>
  );
};
