import { translations, solutionLabels } from '../main/resources/static/js/tt-translations.js';

export { translations, solutionLabels };

function lookup(table: typeof translations.en, key: string) {
  let value: string | typeof table = table;
  for (const part of key.split('.')) {
    if (typeof value === 'string' || !Object.hasOwn(value, part)) return;
    value = value[part]!;
  }
  return typeof value === 'string' ? value : undefined;
}

// Only dictionary HTML is trusted. CMS handlers registered afterwards own their elements.
export function localizeStatic(rewriter: HTMLRewriter, lang: string) {
  if (lang !== 'ja') return;
  for (const [attribute, target] of [
    ['data-i18n', ''], ['data-i18n-html', ''], ['data-i18n-placeholder', 'placeholder'],
    ['data-i18n-aria', 'aria-label'], ['data-i18n-aria-label', 'aria-label'],
    ['data-sol-i18n', ''], ['data-sol-i18n-alt', 'alt'],
  ] as const) {
    const dictionary = attribute.startsWith('data-sol-') ? solutionLabels : translations;
    rewriter.on('[' + attribute + ']', {
      element(element) {
        if (element.hasAttribute('data-tt-editorial') || element.hasAttribute('data-tt-cms')) return;
        const key = element.getAttribute(attribute)!;
        const text = lookup(dictionary.ja, key) || lookup(dictionary.en, key);
        if (!text) return;
        if (target) element.setAttribute(target, text);
        else element.setInnerContent(text, { html: attribute === 'data-i18n-html' });
      },
    });
  }
}
