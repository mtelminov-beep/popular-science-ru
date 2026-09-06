import fs from 'node:fs/promises';
import path from 'node:path';
import { Article, ArticleCategory, FullArticle } from '../src/types';

export type SourceName = 'sciam' | 'askabiologist' | 'futurum' | 'activewild' | 'natgeokids';

export interface SourceArticle extends Article {
  source: SourceName;
  originalUrl: string;
  originalTitle: string;
  originalLanguage: 'en';
}

interface StoredState {
  articles: SourceArticle[];
  translations: Record<string, FullArticle>;
}

const EMPTY_STATE: StoredState = { articles: [], translations: {} };
const MAX_SOURCE_HTML_BYTES = 2_000_000;
const MAX_ARTICLE_TEXT = 18_000;

const sources: Record<SourceName, { url: string; category: ArticleCategory }> = {
  sciam: { url: 'https://www.scientificamerican.com/', category: 'science' },
  askabiologist: { url: 'https://askabiologist.asu.edu/', category: 'biology' },
  futurum: { url: 'https://futurumcareers.com/', category: 'technology' },
  activewild: { url: 'https://www.activewild.com/', category: 'biology' },
  natgeokids: { url: 'https://kids.nationalgeographic.com/', category: 'science' },
};

function stripHtml(value: string): string {
  return value
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function decodeJson(value: string): unknown | null {
  try { return JSON.parse(value); } catch { return null; }
}

function getJsonLdArticle(html: string): Record<string, unknown> | null {
  const scripts = html.match(/<script[^>]+type=["']application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi) || [];
  for (const script of scripts) {
    const raw = script.replace(/^.*?>/s, '').replace(/<\/script>$/i, '').trim();
    const parsed = decodeJson(raw);
    const candidates = Array.isArray(parsed) ? parsed : [parsed];
    for (const candidate of candidates) {
      if (!candidate || typeof candidate !== 'object') continue;
      const record = candidate as Record<string, unknown>;
      const graph = Array.isArray(record['@graph']) ? record['@graph'] : [record];
      const article = graph.find((item) => {
        if (!item || typeof item !== 'object') return false;
        const type = (item as Record<string, unknown>)['@type'];
        return typeof type === 'string' && /Article|NewsArticle/i.test(type);
      });
      if (article && typeof article === 'object') return article as Record<string, unknown>;
    }
  }
  return null;
}

async function fetchText(url: string, limit = MAX_SOURCE_HTML_BYTES): Promise<string> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12_000);
  try {
    const response = await fetch(url, {
      signal: controller.signal,
      redirect: 'follow',
      headers: { 'User-Agent': 'PopularScienceRU/1.0 (+content translation)', Accept: 'text/html,application/xhtml+xml' },
    });
    if (!response.ok) throw new Error(`Источник ответил ${response.status}`);
    const type = response.headers.get('content-type') || '';
    if (!/text\/html|application\/xhtml\+xml/i.test(type)) throw new Error('Источник вернул не HTML');
    const length = Number(response.headers.get('content-length') || 0);
    if (length > limit) throw new Error('Страница источника слишком велика');
    const reader = response.body?.getReader();
    if (!reader) return await response.text();
    const chunks: Uint8Array[] = [];
    let total = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > limit) {
        await reader.cancel();
        throw new Error('Страница источника превышает лимит');
      }
      chunks.push(value);
    }
    const merged = new Uint8Array(total);
    let offset = 0;
    for (const chunk of chunks) { merged.set(chunk, offset); offset += chunk.byteLength; }
    return new TextDecoder().decode(merged);
  } finally {
    clearTimeout(timer);
  }
}

function normaliseUrl(url: string, source: SourceName): string | null {
  try {
    const parsed = new URL(url, sources[source].url);
    const sourceHost = new URL(sources[source].url).hostname.replace(/^www\./, '');
    if (parsed.protocol !== 'https:' || parsed.hostname.replace(/^www\./, '') !== sourceHost) return null;
    parsed.hash = '';
    for (const key of [...parsed.searchParams.keys()]) {
      if (/^(utm_|fbclid|gclid)/i.test(key)) parsed.searchParams.delete(key);
    }
    return parsed.toString();
  } catch { return null; }
}

function extractTitle(html: string): string {
  const jsonLd = getJsonLdArticle(html);
  if (typeof jsonLd?.headline === 'string') return stripHtml(jsonLd.headline);
  const og = html.match(/<meta[^>]+(?:property|name)=["']og:title["'][^>]+content=["']([^"']+)/i);
  if (og) return stripHtml(og[1]);
  const h1 = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
  return h1 ? stripHtml(h1[1]) : '';
}

function extractArticleText(html: string): string {
  const jsonLd = getJsonLdArticle(html);
  if (typeof jsonLd?.articleBody === 'string' && jsonLd.articleBody.length > 300) return stripHtml(jsonLd.articleBody).slice(0, MAX_ARTICLE_TEXT);
  const container = html.match(/<article\b[^>]*>([\s\S]*?)<\/article>/i)?.[1]
    || html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1]
    || html;
  const paragraphs = [...container.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)]
    .map((match) => stripHtml(match[1]))
    .filter((text) => text.length >= 60);
  return paragraphs.join('\n\n').slice(0, MAX_ARTICLE_TEXT);
}

export async function discoverArticles(source: SourceName, category?: ArticleCategory, limit = 2): Promise<SourceArticle[]> {
  const html = await fetchText(sources[source].url);
  const seen = new Set<string>();
  const articles: SourceArticle[] = [];
  const anchors = html.matchAll(/<a\b([^>]*href=["'][^"']+["'][^>]*)>([\s\S]*?)<\/a>/gi);
  for (const anchor of anchors) {
    const href = anchor[1].match(/href=["']([^"']+)["']/i)?.[1];
    const title = stripHtml(anchor[2]);
    if (!href || title.length < 25 || title.length > 180 || /subscribe|privacy|cookie|sign up|read more/i.test(title)) continue;
    const originalUrl = normaliseUrl(href, source);
    if (!originalUrl || seen.has(originalUrl)) continue;
    seen.add(originalUrl);
    const id = `source-${Buffer.from(originalUrl).toString('base64url').slice(0, 48)}`;
    articles.push({ id, title, originalTitle: title, originalUrl, originalLanguage: 'en', source, category: category || sources[source].category, date: new Date().toISOString().slice(0, 10), summary: 'Оригинальная статья ожидает перевода.', readingTime: '—', imageUrl: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=800&auto=format&fit=crop', imageCaption: 'Иллюстрация научной публикации.' });
    if (articles.length >= limit) break;
  }
  if (!articles.length) throw new Error(`Не удалось найти ссылки на статьи у ${source}`);
  return articles;
}

export class ContentStore {
  private state: StoredState = structuredClone(EMPTY_STATE);
  constructor(private readonly filePath: string) {}

  async load(): Promise<void> {
    try {
      this.state = { ...EMPTY_STATE, ...(JSON.parse(await fs.readFile(this.filePath, 'utf8')) as StoredState) };
    } catch (error: any) {
      if (error.code !== 'ENOENT') throw error;
      await fs.mkdir(path.dirname(this.filePath), { recursive: true });
    }
  }
  list(): SourceArticle[] { return [...this.state.articles]; }
  get(id: string): SourceArticle | undefined { return this.state.articles.find((article) => article.id === id); }
  translation(id: string): FullArticle | undefined { return this.state.translations[id]; }
  async add(articles: SourceArticle[]): Promise<number> {
    const existing = new Set(this.state.articles.map((article) => article.originalUrl));
    const added = articles.filter((article) => !existing.has(article.originalUrl));
    this.state.articles.unshift(...added);
    await this.save();
    return added.length;
  }
  async saveTranslation(article: FullArticle): Promise<void> { this.state.translations[article.id] = article; await this.save(); }
  async clearTranslations(): Promise<void> { this.state.translations = {}; await this.save(); }
  private async save(): Promise<void> {
    await fs.mkdir(path.dirname(this.filePath), { recursive: true });
    const temporary = `${this.filePath}.tmp`;
    await fs.writeFile(temporary, JSON.stringify(this.state, null, 2), 'utf8');
    await fs.rename(temporary, this.filePath);
  }
}

export async function translateSourceArticle(article: SourceArticle, ai: any): Promise<FullArticle> {
  if (!ai) throw new Error('Для перевода необходимо настроить GEMINI_API_KEY');
  const html = await fetchText(article.originalUrl);
  const originalTitle = extractTitle(html) || article.originalTitle;
  const originalText = extractArticleText(html);
  if (originalText.length < 500) throw new Error('На странице не найден пригодный для перевода текст статьи');
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: `Ты профессиональный переводчик научно-популярных текстов. Переведи на русский язык ТОЛЬКО приведённую ниже исходную статью. Не добавляй факты, цитаты, выводы, экспертов, источники или разделы, которых нет в оригинале. Сохраняй неопределённость, числа, единицы и ссылки на исследования. Не пересказывай и не расширяй текст. Верни только JSON: {"title":"русский перевод заголовка","summary":"краткое описание только из исходного текста","content":"полный перевод в Markdown","readingTime":"N мин"}.\n\nОРИГИНАЛЬНЫЙ ЗАГОЛОВОК:\n${originalTitle}\n\nОРИГИНАЛЬНЫЙ ТЕКСТ:\n${originalText}`,
    config: { responseMimeType: 'application/json', maxOutputTokens: 8192 },
  });
  const parsed = decodeJson(response.text?.trim() || '');
  if (!parsed || typeof parsed !== 'object') throw new Error('Сервис перевода вернул некорректный JSON');
  const data = parsed as Record<string, unknown>;
  if (typeof data.content !== 'string' || data.content.length < 200) throw new Error('Сервис перевода вернул неполный текст');
  return {
    ...article,
    title: typeof data.title === 'string' ? data.title : originalTitle,
    summary: typeof data.summary === 'string' ? data.summary : article.summary,
    content: data.content,
    readingTime: typeof data.readingTime === 'string' ? data.readingTime : '—',
    whyItMatters: '',
    expertQuote: { author: '', text: '' },
    facts: [],
  };
}
