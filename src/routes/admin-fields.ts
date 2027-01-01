import { html } from 'hono/html';
import type { Row } from '../db/repository';
import { urlFields } from '../services/public-content';
import { imageChoices, isImageField } from '../services/image-settings';
import { imageAccept } from './admin-media-ui';
import {
  booleans, fieldDefault, getProfile, isRequired, multiline, numbers, options, presentationFields, type Module,
} from './admin-content';

const labels: Record<string, string> = {
  branding_logo_image_url: 'Header and footer logo',
  home_faq_cta_background_image: 'FAQ & CTA Shared Background Image',
  home_faq_cta_mobile_background_image: 'FAQ & CTA mobile background image',
  slug: 'URL slug', solution_key: 'Solutions link identifier', icon_svg: 'Icon name', menu_slot: 'Primary menu slot',
  parent_id: 'Parent menu item', client_id: 'Client', active: 'Active', solutions_visible: 'Show on Solutions',
  presentation_preview: 'Illustration only', business_start_date: 'Business start date', jpy_lkr_rate: 'LKR per JPY',
  social_tiktok_enabled: 'Enable TikTok fallback', ga4_measurement_id: 'Google Analytics measurement ID',
  whatsapp_number: 'WhatsApp number', whatsapp_message: 'WhatsApp greeting', highlights_lines: 'Highlights',
};
const help: Record<string, string> = {
  home_hero_background_image: 'Optional still image in place of the homepage video. Clear to restore the video.',
  home_faq_cta_mobile_background_image: 'Optional override on narrow screens. Clearing it uses the shared background.',

  slug: 'Short text used in links, for example web-development.',
  solution_key: 'Use up to 80 lowercase letters, numbers or hyphens. Leave blank for an automatic ID. Changing an existing ID may break shared links.',
  active: 'Choose No to hide this record. If there is a publication status, only Published records can appear.',
  public_visible: 'Choose No to hide this person on the About page and exclude them from the team count.',
  display_order: 'Lower numbers appear first. You can also use Move up and Move down.',
  verified: 'Only active, verified clients count toward the public client total.',
  menu_slot: 'An inactive slot hides the original link. Leave blank for an additional link or a child.',
  enabled: 'A disabled profile also hides the legacy link for this network. Deleting a profile restores any legacy link.',
  contact_project_types: 'One option per line. Leave empty to use the published services and their translations.',
  publication_status: 'Draft and Archived records stay private. Select Published and Active to release a record.',
  solutions_visible: 'Include this published record in the Solutions catalogue.',
  website_url: 'Enter the full site address, starting with https://.',
  cta_primary_text: 'Enter both a button label and a destination to show this button.',
  cta_secondary_text: 'Enter both a button label and a destination to show this button.',
  background_video: 'Choose a video from the media library or enter a path on this site.',
  parent_id: 'Choose a primary link to place this in its submenu.',
  step_number: 'Use a positive number. Display order controls the sequence.',
  business_start_date: 'Leave blank if unknown. Years are calculated from this date.',
  jpy_lkr_rate: 'Enter a positive decimal rate for contact form budget estimates.',
  whatsapp_number: 'Include the international country code. Leave blank to hide WhatsApp links.',
  icon_svg: 'Use an icon name such as code, mobile or cloud.',
  platform: 'Use the platform name, for example facebook, instagram, linkedin, tiktok, twitter, github or youtube.',
  highlights_lines: 'Enter one highlight per line, up to 20 lines of 200 characters each.',
  profile_url: 'Use a complete HTTPS link to your public profile.',
  features: 'Service capabilities, one per line.', business_benefits: 'One benefit per line.',
  target_customers: 'One need per line. Takes priority over customer problems.',
  page_group: 'Supplementary About statistics. Company counts come from published records.',
  preview_video_url: 'Main card & desktop preview clip. Max 8 MiB. Recommended: silent H.264 MP4, 8–15s, ~720p (1–3 MB).',
  mobile_video_url: 'Optional portrait/mobile preview clip (falls back to main clip). Max 8 MiB.',
  poster_url: 'Card & video poster image. Automatically captured from the preview video when uploaded, or choose/upload a custom image.',
  demo_url: 'Approved HTTPS live demo URL (e.g. https://demo.ttsoftware.tech/restaurant-01/).',
};
const videoAccept = 'video/mp4,video/webm,video/quicktime';
const isVideoField = (name: string) => ['background_video', 'preview_video_url', 'mobile_video_url'].includes(name);
const pages = ['home', 'solutions', 'about', 'process', 'contact'];

const titleCase = (key: string) => key.replaceAll('_', ' ').replaceAll('-', ' ').replace(/^./, c => c.toUpperCase());
const imageDefaults: Record<string, string> = {
  branding_logo_image_url: '/wp-content/uploads/2026/03/logo2-96.png',
  home_hero_background_image: '/new-hero-poster.jpg',
  contact_workspace_image_url: '/wp-content/uploads/2026/contact/workspace-visual.png',
  contact_city_image_url: '/wp-content/uploads/2026/contact/city-cta.png',
  home_faq_cta_background_image: '/assets/home/footerbg.png',
  home_faq_cta_mobile_background_image: '/assets/home/footerbg.png',
  home_challenges_background_image: '/wp-content/uploads/2026/05/home/challenges-section-bg.webp',
};

type Choice = [string, string];
function choices(name: string, refs: Row[], module?: Module): Choice[] | undefined {
  if (name === 'client_id' || name === 'parent_id') {
    return [['', 'None'], ...refs.map((row): Choice => [String(row.id), String(row.name ?? row.label)])];
  }
  if (booleans.has(name) || name === 'presentation_preview') return [['0', 'No'], ['1', 'Yes']];
  if (name === 'social_tiktok_enabled') return [['', 'Default'], ['true', 'Yes'], ['false', 'No']];
  if (imageChoices[name]) return [['', 'Default'], ...imageChoices[name].map((value): Choice => [value, titleCase(value)])];
  const predefined = name === 'menu_slot' ? ['', ...pages] :
    name === 'page' ? module?.table === 'faq_items' ? ['home', 'solutions', 'process'] : pages :
      name === 'page_group' ? ['', 'ABOUT_GLOBAL'] : options[name];
  return predefined?.map(value => [value, value ? titleCase(value.toLowerCase()) : 'None']);
}

export function field(name: string, value: string | number | null, module?: Module, refs: Row[] = []) {
  const base = name.replace(/_ja$/, '');
  const label = (labels[base] ?? titleCase(base)) + (name.endsWith('_ja') ? ' (Japanese)' : '');
  const required = module && isRequired(module, name);
  const selected = String(value ?? '');
  const select = choices(name, refs, module);
  if (select && selected && !select.some(([option]) => option === selected)) select.push([selected, selected]);
  const picture = isImageField(name);
  const video = isVideoField(name);
  const media = video ? 'videos' : '';
  const type = numbers.has(name) || name === 'jpy_lkr_rate' ? 'number' :
    name === 'business_start_date' ? 'date' : name === 'contact_email' ? 'email' : 'text';
  const limit = !module ? 4000 : multiline.has(name) || name.startsWith('highlights_lines') ? 16000 : urlFields.has(name) || name === 'profile_url' ? 500 : 300;
  const attributes = html`name="${name}" id="${name}" ${required ? 'required' : ''}`;
  const textArea = name.startsWith('highlights_lines') || multiline.has(name) ||
    name.endsWith('_description') || name.endsWith('_description_ja') ||
    ['footer_about_text', 'contact_project_types'].includes(name) ||
    (module?.table === 'hero_sections' && ['title', 'title_highlight'].includes(base));
  const input = select ? html`<select ${attributes}>${select.map(([option, caption]) =>
    html`<option value="${option}" ${option === selected ? 'selected' : ''}>${caption}</option>`)}</select>` :
    textArea ?
      html`<textarea ${attributes} maxlength="${limit}">${value}</textarea>` :
      html`<input ${attributes} type="${type}" maxlength="${limit}" value="${value}"
        ${type === 'number' ? html`min="${['rating','step_number'].includes(name) ? 1 : 0}" step="${name === 'jpy_lkr_rate' ? 'any' : 1}"` : ''}
        ${name === 'rating' ? html`max="5"` : ''} ${type === 'date' ? html`max="${new Date().toISOString().slice(0, 10)}"` : ''}
        ${picture ? html`data-media-url` : ''} ${video ? html`data-video-url` : ''} ${media ? html`list="${media}"` : ''} ${name === 'solution_key' ? html`pattern="[a-z0-9][a-z0-9\\-]{0,79}"` : ''}>`;
  return html`<div class="form-group" ${picture ? html`data-media-picker data-media-default="${imageDefaults[name] ?? ''}"` : ''} ${video ? html`data-video-picker data-video-field="${name}"` : ''}><label for="${name}">${label}${required ? ' *' : ''}</label>${input}
    ${picture ? html`<img class="ad-preview" alt="Selected image preview" hidden>
      <div class="ad-media-tools">
        <button type="button" class="btn btn-outline" data-media-library>Media Library</button>
        <button type="button" class="btn btn-outline" data-media-reset>${imageDefaults[name] ? 'Reset to default' : 'Remove image'}</button>
      </div>
      <details class="ad-media-drop"><summary>Upload image</summary>
        <label>Choose or drop file <input type="file" accept="${imageAccept}"></label>
        <label>Library alt text <input type="text" maxlength="300" data-media-alt></label>
        <button type="button" class="btn btn-primary" data-media-upload>Upload</button>
        <progress max="100" value="0" hidden></progress>
      </details><small aria-live="polite" data-media-status></small>` : ''}
    ${video ? html`<video class="ad-video-preview" controls muted playsinline preload="auto" hidden></video>
      <div class="ad-media-tools">
        <button type="button" class="btn btn-outline" data-video-library>Media Library</button>
        ${name === 'preview_video_url' ? html`<button type="button" class="btn btn-outline" data-video-capture-poster hidden>Use current frame as poster</button>` : ''}
        <button type="button" class="btn btn-outline" data-video-reset>Remove video</button>
      </div>
      <details class="ad-media-drop"><summary>Upload video</summary>
        <label>Choose or drop video (max 8 MiB · MP4, WebM, MOV) <input type="file" accept="${videoAccept}"></label>
        <label>Library title / alt <input type="text" maxlength="300" data-video-alt></label>
        <div class="ad-media-tools">
          <button type="button" class="btn btn-primary" data-video-upload>Upload video</button>
          <button type="button" class="btn btn-outline" data-video-retry hidden>Retry upload</button>
        </div>
        <progress max="100" value="0" hidden></progress>
      </details><small aria-live="polite" data-video-status></small>` : ''}
    ${help[base] ? html`<small>${help[base]}</small>` : ''}</div>`;
}

export function mediaOptions(files: Row[]) {
  return html`<datalist id="videos">${files.map(file =>
    html`<option value="/${String(file.file_path).replace(/^\//,'')}">${file.original_name}</option>`)}</datalist>`;
}

function presentation(module: Module, record: Row | null) {
  const profile = getProfile(record?.presentation_json);
  return html`<fieldset><legend>Solutions presentation</legend>
    <p>Use one item per line, up to 30 items. English lists below are fallbacks for empty main fields. Japanese lists take priority in Japanese.</p>
    ${module.table === 'projects' ? field('presentation_preview', profile.isPreviewIllustration ? 1 : 0) : ''}
    ${['en', 'ja'].map(locale => {
      const copy = getProfile(profile[locale]);
      return html`<h3>${locale === 'en' ? 'English' : 'Japanese'}</h3><div class="ad-grid">${presentationFields(module).map(key => {
        const name = 'presentation_' + locale + '_' + key;
        const value = copy[key];
        return html`<div class="form-group"><label for="${name}">${key === 'imageAlt' ? 'Image description' : titleCase(key)}</label>
          ${key === 'imageAlt' ? html`<input id="${name}" name="${name}" type="text" maxlength="300" value="${String(value ?? '')}">` :
            html`<textarea id="${name}" name="${name}" maxlength="16000">${Array.isArray(value) ? value.join('\n') : ''}</textarea>`}</div>`;
      })}</div>`;
    })}</fieldset>`;
}

export function editor(module: Module, record: Row | null, refs: Row[]) {
  const sections = new Map<string, string[]>();
  for (const name of module.fields.split(' ')) {
    const section = /^(active|display_order|publication_status|solutions_visible|public_visible|verified|enabled|featured)$/.test(name)
      ? 'Visibility and order' : name.endsWith('_ja') ? 'Japanese' :
        isImageField(name) || urlFields.has(name) ? 'Links and media' : name.startsWith('seo_') ? 'Search metadata' : 'Details';
    if (!sections.has(section)) sections.set(section, []);
    sections.get(section)!.push(name);
  }
  const translations = sections.get('Japanese') ?? [];
  const missing = translations.filter(name => record?.[name.slice(0,-3)] && !record[name]);
  return html`<p>* Required. ${translations.length ? 'Empty Japanese fields use the English text.' : ''}
    ${missing.length ? 'English fallback in use for ' + missing.map(name => titleCase(name.slice(0,-3))).join(', ') + '.' : ''}
    </p>${[...sections].map(([section, names]) =>
    html`${section === 'Visibility and order' && ['projects','services'].includes(module.table) ? presentation(module, record) : ''}
    <fieldset><legend>${section}</legend><div class="ad-grid">${names.map(name => {
      const value = record ? record[name] ?? null : fieldDefault(name, module);
      if (name.startsWith('highlights_json')) {
        const items = value ? JSON.parse(String(value)) : [];
        return field(name.replace('highlights_json','highlights_lines'), items.map((item: string | { text: string }) =>
          typeof item === 'string' ? item : item.text).join('\n'), module);
      }
      return field(name, value, module, refs);
    })}</div></fieldset>`)}`;
}
