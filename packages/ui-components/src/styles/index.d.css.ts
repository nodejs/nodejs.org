/**
 * Ambient declarations for CSS modules and plain CSS imports.
 *
 * TODO(@alexicum): Replace with auto-generated per-file type declarations, e.g. via
 * `css-modules-kit`, so that each `.module.css` ships its own `.d.css.ts` with
 * exact class names instead of a wildcard fallback.
 */

declare module '*.css' {
  const classes: Readonly<Record<string, string>>;
  export default classes;
}

declare module '*.module.css' {
  const classes: Readonly<Record<string, string>>;
  export default classes;
}
