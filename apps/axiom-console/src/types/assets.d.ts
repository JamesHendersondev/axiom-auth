/**
 * Global Type Declarations for Assets.
 * This tells TypeScript to treat CSS files as modules,
 * allowing us to use path aliases (@/) for styles.
 */

declare module '*.css' {
  const content: { [className: string]: string };
  export default content;
}

declare module '*.svg' {
  const content: any;
  export default content;
}

declare module '*.png' {
  const content: any;
  export default content;
}

declare module '*.jpg' {
  const content: any;
  export default content;
}
