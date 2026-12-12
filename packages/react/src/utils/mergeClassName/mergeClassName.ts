import clsx from 'clsx';

type ClassNameProp<State> = string | ((state: State) => string | undefined) | undefined;

export const mergeClassName =
  <State>(base: string, className: ClassNameProp<State>) =>
  (state: State) =>
    clsx(base, typeof className === 'function' ? className(state) : className);
