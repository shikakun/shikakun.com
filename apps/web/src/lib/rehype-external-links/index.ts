import type { Element, Root } from 'hast';
import { visit } from 'unist-util-visit';
import { NEW_WINDOW_DESCRIPTION_ID } from '../../consts';

const pathElement = (d: string): Element => ({
  type: 'element',
  tagName: 'path',
  properties: { d },
  children: [],
});

// コンポーネントで使うreact-iconsのLuExternalLink（Lucideのexternal-link）と同じ図形にそろえる
const createExternalLinkIcon = (): Element => ({
  type: 'element',
  tagName: 'svg',
  properties: {
    dataExternalLinkIcon: '',
    ariaHidden: 'true',
    viewBox: '0 0 24 24',
    width: '1em',
    height: '1em',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: '2',
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
  },
  children: [
    pathElement('M15 3h6v6'),
    pathElement('M10 14 21 3'),
    pathElement('M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6'),
  ],
});

export function rehypeExternalLinks() {
  return (tree: Root): void => {
    visit(tree, 'element', (node) => {
      if (node.tagName !== 'a') return;
      const href = node.properties?.href;
      if (typeof href === 'string' && (href.startsWith('http://') || href.startsWith('https://'))) {
        node.properties.target = '_blank';
        const relSet = new Set([...(node.properties.rel ?? []), 'noopener', 'noreferrer']);
        node.properties.rel = Array.from(relSet);
        node.properties.ariaDescribedBy = [NEW_WINDOW_DESCRIPTION_ID];
        node.children.push(createExternalLinkIcon());
      }
    });
  };
}
