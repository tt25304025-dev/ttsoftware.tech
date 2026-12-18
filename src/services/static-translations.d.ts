declare module '*tt-translations.js' {
  interface Dictionary {
    [key: string]: string | Dictionary;
  }
  export const translations: { en: Dictionary; ja: Dictionary };
  export const solutionLabels: { en: Dictionary; ja: Dictionary };
}
