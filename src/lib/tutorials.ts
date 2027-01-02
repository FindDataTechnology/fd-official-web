import raw from '../data/tutorials-v1.json';

export type TutorialLocale = 'en' | 'zh';

export interface TutorialChapter {
  id: string;
  start: number;
  time: string;
  title: Record<TutorialLocale, string>;
  paragraphs: string[];
}

export interface TutorialItem {
  id: string;
  slug: string;
  order: number;
  series: 'core' | 'domain';
  status: 'published' | 'in-production';
  publishedAt?: string;
  title: Record<TutorialLocale, string>;
  summary: Record<TutorialLocale, string>;
  durationSec: number;
  duration: string;
  badge: Record<TutorialLocale, string>;
  statusNote?: Record<TutorialLocale, string>;
  evidenceBoundary: Record<TutorialLocale, string>;
  platforms: {
    bilibili?: { url: string; bvid?: string };
    weibo?: { url: string; account?: string };
  };
  chapters: TutorialChapter[];
}

export interface TutorialsData {
  schema: string;
  updated: string;
  releaseNote: Record<TutorialLocale, string>;
  repository: string;
  items: TutorialItem[];
}

export const tutorials = raw as TutorialsData;

export const tutorialItems = (): TutorialItem[] =>
  [...tutorials.items].sort((a, b) => a.order - b.order);

export const publishedTutorials = (): TutorialItem[] =>
  tutorialItems().filter((i) => i.status === 'published');

export const upcomingTutorials = (): TutorialItem[] =>
  tutorialItems().filter((i) => i.status === 'in-production');

export const tutorialBySlug = (slug: string): TutorialItem | undefined =>
  tutorials.items.find((i) => i.slug === slug && i.status === 'published');

export const baseFor = (locale: TutorialLocale) => (locale === 'zh' ? '/zh' : '');
