/**
 * Imports global type definitions (shims) for CSS files.
 * Required so they are included in the public package types ("types": "./dist/types.d.ts").
 * This ensures consumer apps can properly resolve style imports.
 */
import './styles/index.d.css.ts';

import type {
  SVGProps,
  AnchorHTMLAttributes,
  ReactElement,
  JSXElementConstructor,
  ReactNode,
} from 'react';

export type LogoVariant = 'default' | 'pride';
export type TailwindSVG = SVGProps<SVGSVGElement> & { tw?: string };
export type BlogPreviewType = 'announcements' | 'release' | 'vulnerability';
export type LinkLike =
  JSXElementConstructor<AnchorHTMLAttributes<HTMLAnchorElement>> | 'a';

export type FormattedMessage =
  | string
  | ReactElement<HTMLElement, string | JSXElementConstructor<HTMLElement>>
  | ReadonlyArray<ReactNode>;

export type SimpleLocaleConfig = {
  code: string;
  localName: string;
  name: string;
  hrefLang: string;
};

export type Heading = {
  depth: number;
  value: string;
  data?: { id?: string; type?: string } & Record<string, unknown>;
};
