# デザイントークン（packages/design-tokens）

## 概要

`@shikakun/design-tokens`は、サイトとコンポーネントライブラリで共有するデザイントークンのパッケージ。トークンはDTCG（Design Tokens Community Group）形式のJSON（`$schema: 2025.10`）で`src/`に定義し、Style Dictionaryでビルドする。GitHub Packagesへ公開される（[ci-cd.md](./ci-cd.md)）。

## トークンの構成

| ファイル | トークン | 内容 |
| --- | --- | --- |
| `src/color/palette.json` | `color.palette.*` | 原色パレット。white/black/transparentとgray/green/blue/redの各50〜950。oklch色空間で定義（hex併記）。生成スクリプトの出力で、手で編集しない（[カラーパレットの決め方](#カラーパレットの決め方)） |
| `src/color/semantic.json` | `color.semantic.*` | 意味づけされた色。`primary`→green、`neutral`→gray、`informative`→blue、`negative`→redをパレット参照（`{color.palette.…}`）で定義 |
| `src/elevation/shadow.json` | `elevation.shadow.0〜3` | 影 |
| `src/motion/duration.json`・`easing.json` | `motion.duration.default`・`motion.easing.default` | モーション |
| `src/size/border.json` | `size.border.m/l/xl` | 枠線の太さ |
| `src/size/interactiveComponent.json` | `size.interactiveComponent.s/m` | インタラクティブ要素の高さ |
| `src/size/radius.json` | `size.radius.m/l/xl/full` | 角丸 |
| `src/size/scale.json` | `size.scale.*` | px対応のremスケール（minus1・0〜） |
| `src/size/spacing.json` | `size.spacing.3xs〜` | 余白 |
| `src/typography/*.json` | `typography.*` | fontFamily（sansSerif/monospace/default）・fontSize（2xs〜6xl）・fontWeight（normal/bold/default）・letterSpacing・lineHeight（fontSizeごとにdense/normal/comfort） |

## カラーパレットの決め方

`src/color/palette.json`は、`scripts/palette.ts`に実装した次のルールから`pnpm --filter @shikakun/design-tokens generate:palette`で生成する。値を変えるときはルール（定数）を変えて再生成する。

1. **明度は全色で共通**：50〜950の明度（oklchのL）は全色で同じ値を使う。値はTailwind CSS v4のgreenの明度を土台に、900だけを800と950の中間に置く。これにより、色に関係なく白に対して600は3:1以上、700は4.5:1以上、800は7:1以上のコントラスト（WCAG 2.2）を持つ。
2. **色相**：green（primary）とgray（neutral）は180（ティール）、blue（informative）は265。red（negative）は役割で色相を切り替え、塗りやタグ、淡い背景に使う500までは56（橙）、文字に使う700からは30（赤）、600はその間を明度で補間する。橙は暗くすると茶色に見えるため、文字の段では赤にする。意味の違う色どうしの600・700は、1型・2型・3型の色覚シミュレーション（Machado et al. 2009）でOKLabの色差0.02以上離れている。状態は色だけでなく形でも伝える。
3. **greenの彩度は、段ごとの見えの彩度（トーン）で決める**：見えの彩度（HCTのchroma、すなわちCAM16のC）を、50から順に9・13・24・34・42・54・46・35・25・18・13に合わせる。色相によってsRGBで出せる彩度の上限が違っても、同じトーンの鮮やかさに見える。ただし、その段の明度と色相でsRGBが表せる最大の彩度に対する割合（以下、割合）は、300以下の明るい段では割合表（62%）まで、400以上では90%までにする。明るく、出せる範囲の限界に近い色は、蛍光色のように光って見えるため。
   - ティールはsRGBで明度0.895のとき最も鮮やかになり、200と300がその前後にある。このため100〜300の見えの彩度は、割合が5割以下になる値に抑える。
   - 400の見えの彩度は、割合が300と500のあいだを明度で補間した値（約71%）になるように選ぶ。彩度の山を500に置き、明るい400が500より鮮やかに飛び出さないようにする。
   - 50は9より下げない。neutral（全段7）と見分けられなくなるため。
4. **blueとredの彩度は、見えの彩度をgreenに合わせた帯に収める**：割合表（3の値に加え、400が72%、500が80%、600が75%、700が65%、800が52%、900が46%、950が40%）から出発し、見えの彩度が同じ段のgreenの1倍から上限までに収まるよう調整する。上限はblueが1.2倍、redが1.35倍。下限まで強めるときは、割合90%を超えない。
5. **grayは見えの彩度を全段7にそろえる**：greenと同じ色相で、全段を同じだけ色づける。7は、色相180でhexへ丸めても色相が崩れない最小の量（950を除く）。
6. **彩度の山は1つ**：いちばん彩度の高い段から離れるほど、彩度が増えないようにする。

`scripts/palette.test.ts`は、`palette.json`が生成結果と一致すること、全色で600/700/800が上記のコントラストを満たすことを検査する（`pnpm --filter @shikakun/design-tokens test`）。

## ビルドと出力

`style-dictionary.config.ts`で3つの出力を生成する（`pnpm --filter @shikakun/design-tokens build`）。

| 出力 | 形式 | エクスポート |
| --- | --- | --- |
| `dist/tokens.css` | `css/variables`（`:root`のCSS変数。例：`--color-semantic-primary-500`、`--size-spacing-m`） | `@shikakun/design-tokens/css` |
| `dist/index.js` | `javascript/esm` | `@shikakun/design-tokens` |
| `dist/index.d.ts` | カスタムformat`typescript/shikakun-declarations`（トークンごとの`export const`宣言と、typography配下をまとめた`Typography`オブジェクトの宣言） | 同上の型 |

## 利用方法と既知の問題

- **CSS変数として使うのが実際の利用方法**。`apps/web`の`Layout.astro`と`packages/react`のStorybookが`@shikakun/design-tokens/css`をimportし、各CSS Modulesが`var(--…)`で参照する。
- **JavaScriptのエクスポートは実質使えない**：`dist/index.js`（javascript/esm形式）と`dist/index.d.ts`（カスタム宣言）の構造が一致しておらず、JavaScript/TypeScriptからトークン値を参照できない。このため、JavaScriptでトークン値が必要な箇所（例：`apps/og/src/consts.ts`の配色）は値をローカル定数として持ち、対応するトークン名をコメントに記す運用になっている。

## 関連ファイル

| ファイル | 役割 |
| --- | --- |
| `packages/design-tokens/src/**/*.json` | トークン定義（DTCG形式） |
| `packages/design-tokens/scripts/palette.ts` | カラーパレットのルールと生成処理 |
| `packages/design-tokens/scripts/generate-palette.ts` | `src/color/palette.json`を書き出すCLI |
| `packages/design-tokens/scripts/palette.test.ts` | 生成結果との一致とコントラストの検査 |
| `packages/design-tokens/style-dictionary.config.ts` | ビルド設定とカスタムformat |
| `packages/design-tokens/package.json` | exports（`.`と`./css`）・publishConfig |
