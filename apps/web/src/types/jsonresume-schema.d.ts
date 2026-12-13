// @jsonresume/schemaは型定義を同梱していないため、使う関数だけを宣言する
declare module '@jsonresume/schema' {
  export function validate(
    resume: unknown,
    callback: (errors: unknown, valid: boolean) => void,
  ): void;
}
