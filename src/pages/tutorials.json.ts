import type { APIRoute } from 'astro';
import { tutorials, tutorialItems } from '../lib/tutorials';

// Build-time canonical feed for the long-form tutorial films. Same data file
// as /tutorials and /zh/tutorials, so the index pages, detail pages, sitemap
// and this feed cannot drift apart.
export const GET: APIRoute = async () => {
  const items = tutorialItems().map((item) => ({
    id: item.id,
    slug: item.slug,
    order: item.order,
    series: item.series,
    status: item.status,
    published_at: item.publishedAt ?? null,
    duration_seconds: item.durationSec,
    duration: item.duration,
    title: item.title,
    summary: item.summary,
    badge: item.badge,
    status_note: item.statusNote ?? null,
    evidence_boundary: item.evidenceBoundary,
    platforms: item.platforms,
    chapters: item.chapters,
    url:
      item.status === 'published'
        ? { en: `/tutorials/${item.slug}`, zh: `/zh/tutorials/${item.slug}` }
        : null,
  }));
  const payload = {
    schema_version: '1',
    schema: tutorials.schema,
    updated: tutorials.updated,
    release_note: tutorials.releaseNote,
    repository: tutorials.repository,
    items,
  };
  return new Response(JSON.stringify(payload, null, 2) + '\n', {
    headers: { 'Content-Type': 'application/json' },
  });
};
