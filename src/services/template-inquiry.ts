import { query } from '../db/repository';
import { publicMediaUrl } from '../storage/media-library';

export const templateSlugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export async function templateInquiry(db: D1Database, slug: string, locale: string) {
  if (slug.length > 80 || !templateSlugPattern.test(slug)) return null;
  const record = await query(db, `SELECT slug, title, title_ja, poster_url FROM website_templates
    WHERE slug = ? AND publication_status = 'PUBLISHED'`, [slug]).first<{
      slug: string; title: string; title_ja: string; poster_url: string | null;
    }>();
  if (!record) return null;
  return {
    slug: record.slug,
    title: locale === 'ja' ? record.title_ja || record.title : record.title,
    poster: publicMediaUrl(record.poster_url),
  };
}
