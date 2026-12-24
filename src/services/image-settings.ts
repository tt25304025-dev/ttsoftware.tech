import { safeUrl } from '../security';

export const imageSettings = [
  'home_faq_cta_background_image', 'home_faq_cta_mobile_background_image',
  'home_faq_cta_background_position', 'home_faq_cta_background_size', 'home_faq_cta_overlay',
  'home_technology_background_image', 'home_challenges_background_image', 'home_hero_background_image',
  'branding_logo_image_url', 'contact_workspace_image_url', 'contact_city_image_url',
] as const;

export const imageChoices: Record<string, readonly string[]> = {
  home_faq_cta_background_position: ['center', 'center top', 'center bottom'],
  home_faq_cta_background_size: ['cover', 'contain'],
  home_faq_cta_overlay: ['soft', 'default', 'strong'],
};

export const isImageField = (key: string) =>
  /(?:image_url|logo_url|avatar_url|background_image|og_image)$/.test(key) ||
  ['poster_url', 'desktop_url', 'mobile_url'].includes(key);

export function imageSettingValue(key: string, value: string) {
  return imageChoices[key]?.includes(value) ? value :
    isImageField(key) ? safeUrl(value, { relative: true }) ?? '' : '';
}

function backgroundUrl(value: string | undefined) {
  const url = safeUrl(value, { relative: true });
  // Quote the URL and exclude raw style-tag boundaries and CSS escapes.
  return url ? 'url("' + url + '")' : '';
}

export function homeBackgroundCss(settings: Record<string, string>) {
  const rules: string[] = [];
  const image = backgroundUrl(settings.home_faq_cta_background_image);
  const mobile = backgroundUrl(settings.home_faq_cta_mobile_background_image);
  const position = imageSettingValue('home_faq_cta_background_position', settings.home_faq_cta_background_position ?? '');
  const size = imageSettingValue('home_faq_cta_background_size', settings.home_faq_cta_background_size ?? '');
  const overlay = settings.home_faq_cta_overlay;
  const style = [
    image && '--tt-shared-art:' + image,
    position && '--tt-shared-position:' + position,
    size && '--tt-shared-size:' + size,
    overlay === 'soft' ? '--tt-shared-overlay:linear-gradient(90deg,rgba(4,7,20,.52),rgba(4,7,20,.35))' :
      overlay === 'strong' ? '--tt-shared-overlay:linear-gradient(90deg,rgba(4,7,20,.72),rgba(4,7,20,.56))' : '',
  ].filter(Boolean);
  if (style.length) rules.push('#tt-faq-cta{' + style.join(';') + '}');
  if (mobile) rules.push('@media(max-width:960px){#tt-faq-cta{--tt-shared-art:' + mobile + '}}');
  for (const [key, selector] of [
    ['home_hero_background_image', '#hero-container .bricks-background-video-wrapper'],
    ['home_challenges_background_image', '#text-reveal-container'],
    ['home_technology_background_image', '#brxe-jcsybt'],
  ] as const) {
    const value = backgroundUrl(settings[key]);
    if (value) rules.push(selector + '{background-image:' + value + '}');
  }
  return rules.join('\n');
}
