import React, { useState, useEffect } from 'react';
import Markdown from 'react-markdown';
import { 
  ArrowLeft, Clock, Calendar, MessageSquare, Info, 
  Lightbulb, CheckCircle2, Bookmark, Share2, Sparkles, 
  Download, FileText, Image
} from 'lucide-react';
import { FullArticle } from '../types';

interface ArticleViewProps {
  article: FullArticle;
  onBack: () => void;
  isGenerating?: boolean;
}

const categoryLabels: Record<string, string> = {
  science: 'Наука',
  archaeology: 'Археология',
  biology: 'Биология',
  dinosaurs: 'Динозавры',
  physics: 'Физика',
  space: 'Космос',
  science_fiction: 'Научная фантастика',
  ask_us_anything: 'Вопросы и ответы',
  weird_facts: 'Странные факты',
  life_science: 'Науки о жизни',
  earth_science: 'Науки о Земле',
  technology: 'Технологии',
  ai_robotics: 'ИИ и Роботы',
  aviation_spaceflight: 'Авиация и Космос',
  clean_energy: 'Чистая энергетика',
  engineering: 'Инженерия',
  diy: 'Своими руками',
  electronics: 'Электроника',
  diy_workshop: 'Мастерская',
  gear: 'Гаджеты',
  outdoor_survival: 'Снаряжение',
  consumer_tech: 'Потребительская техника'
};

export const ArticleView: React.FC<ArticleViewProps> = ({ article, onBack, isGenerating = false }) => {
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [showShareTooltip, setShowShareTooltip] = useState(false);
  const [isExportingUArticle, setIsExportingUArticle] = useState(false);

  useEffect(() => {
    // Scroll to top on article change
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [article.id]);

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setShowShareTooltip(true);
    setTimeout(() => setShowShareTooltip(false), 2000);
  };

  const formatDate = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('ru-RU', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    } catch {
      return dateStr;
    }
  };

  // Export as stand-alone, highly polished HTML file
  const handleExportHTML = () => {
    const categoryName = categoryLabels[article.category] || 'Popular Science';
    
    const htmlContent = `<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${article.title}</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
      line-height: 1.625;
      color: #1e293b;
      max-width: 800px;
      margin: 40px auto;
      padding: 0 20px;
      background-color: #fafafa;
    }
    .container {
      background: #ffffff;
      padding: 40px;
      border-radius: 12px;
      box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.05), 0 2px 4px -2px rgb(0 0 0 / 0.05);
      border: 1px solid #f1f5f9;
    }
    .badge {
      display: inline-block;
      background: #f0fdf4;
      color: #15803d;
      padding: 4px 12px;
      font-size: 0.75rem;
      font-weight: 700;
      border-radius: 9999px;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      margin-bottom: 20px;
    }
    h1 {
      font-size: 2.25rem;
      font-weight: 800;
      color: #0f172a;
      line-height: 1.2;
      margin-top: 0;
      margin-bottom: 20px;
      letter-spacing: -0.025em;
    }
    .meta {
      font-size: 0.875rem;
      color: #64748b;
      margin-bottom: 30px;
      padding-bottom: 20px;
      border-bottom: 1px solid #e2e8f0;
      display: flex;
      gap: 15px;
    }
    .summary {
      font-size: 1.1rem;
      color: #334155;
      font-style: italic;
      background: #f8fafc;
      padding: 20px;
      border-left: 4px solid #3b82f6;
      margin-bottom: 35px;
      border-radius: 0 8px 8px 0;
    }
    h2 {
      font-size: 1.5rem;
      font-weight: 700;
      color: #0f172a;
      margin-top: 40px;
      margin-bottom: 16px;
      border-bottom: 1px solid #f1f5f9;
      padding-bottom: 8px;
    }
    p {
      margin-top: 0;
      margin-bottom: 20px;
      font-size: 1rem;
      color: #334155;
    }
    ul, ol {
      margin-top: 0;
      margin-bottom: 20px;
      padding-left: 24px;
    }
    li {
      margin-bottom: 8px;
      color: #334155;
    }
    .widget {
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      padding: 24px;
      border-radius: 8px;
      margin-top: 40px;
    }
    .widget h3 {
      margin-top: 0;
      margin-bottom: 12px;
      font-size: 0.875rem;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: #475569;
    }
    .widget p {
      margin-bottom: 0;
      font-size: 0.95rem;
    }
    .quote-box {
      border-left: 4px solid #3b82f6;
      padding-left: 16px;
      margin: 20px 0;
    }
    .quote-text {
      font-style: italic;
      font-size: 1.1rem;
      color: #1e293b;
      margin-bottom: 8px;
    }
    .quote-author {
      font-size: 0.875rem;
      font-weight: 600;
      color: #64748b;
    }
    footer {
      text-align: center;
      margin-top: 60px;
      font-size: 0.8rem;
      color: #94a3b8;
      border-top: 1px solid #e2e8f0;
      padding-top: 25px;
    }
  </style>
</head>
<body>
  <div class="container">
    <span class="badge">${categoryName}</span>
    <h1>${article.title}</h1>
    <div class="meta">
      <span>Дата: ${formatDate(article.date)}</span>
      <span>•</span>
      <span>${article.readingTime}</span>
    </div>
    
    <div class="summary">
      ${article.summary}
    </div>

    <div class="content">
      ${article.content.split('\n').map(line => {
        if (line.startsWith('## ')) {
          return `<h2>${line.replace('## ', '')}</h2>`;
        } else if (line.trim().startsWith('- ') || line.trim().startsWith('* ')) {
          return `<li>${line.replace(/^[-*]\s+/, '')}</li>`;
        } else if (line.trim()) {
          return `<p>${line}</p>`;
        }
        return '';
      }).join('\n')}
    </div>

    ${article.whyItMatters ? `
    <div class="widget" style="background: #fffbeb; border-color: #fef3c7;">
      <h3 style="color: #b45309;">💡 Почему это важно</h3>
      <p style="color: #78350f;">${article.whyItMatters}</p>
    </div>
    ` : ''}

    ${article.expertQuote && article.expertQuote.text ? `
    <div class="widget">
      <h3>💬 Мнение эксперта</h3>
      <div class="quote-box">
        <div class="quote-text">«${article.expertQuote.text}»</div>
        <div class="quote-author">— ${article.expertQuote.author}</div>
      </div>
    </div>
    ` : ''}

    ${article.facts && article.facts.length > 0 ? `
    <div class="widget">
      <h3>🧬 Научные факты</h3>
      <ul style="list-style-type: square; padding-left: 20px; margin-bottom: 0;">
        ${article.facts.map(f => `<li style="margin-bottom: 10px;">${f}</li>`).join('')}
      </ul>
    </div>
    ` : ''}

    <footer>
      Экспортировано из приложения "Popular Science на русском" • Все права сохранены
    </footer>
  </div>
</body>
</html>`;

    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `PopSci_${article.id}.html`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // PDF Export by leveraging print view inside a hidden iframe (prevents iframe sandbox printing parent layout)
  const handleExportPDF = () => {
    const proseEl = document.querySelector('.prose');
    const contentHtml = proseEl ? proseEl.innerHTML : '';

    const htmlContent = `
      <html>
        <head>
          <title>${article.title}</title>
          <style>
            @media print, screen {
              body {
                font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
                color: #1e293b;
                line-height: 1.6;
                padding: 20px;
                margin: 0;
              }
              h1 {
                font-size: 24pt;
                color: #0f172a;
                margin-bottom: 8px;
                font-weight: 800;
                line-height: 1.25;
              }
              .meta {
                font-size: 9pt;
                color: #64748b;
                margin-bottom: 20px;
                font-family: monospace;
                border-bottom: 1px solid #e2e8f0;
                padding-bottom: 10px;
              }
              .hero-image {
                width: 100%;
                max-height: 350px;
                object-fit: cover;
                border-radius: 8px;
                margin-bottom: 20px;
              }
              .caption {
                font-size: 8.5pt;
                color: #64748b;
                font-style: italic;
                margin-top: -15px;
                margin-bottom: 20px;
                padding: 5px 10px;
                background: #f8fafc;
                border-radius: 4px;
              }
              h2 {
                font-size: 15pt;
                color: #0f172a;
                margin-top: 24px;
                margin-bottom: 12px;
                font-weight: 700;
                page-break-after: avoid;
                border-bottom: 1px solid #f1f5f9;
                padding-bottom: 5px;
              }
              p {
                font-size: 10.5pt;
                margin-bottom: 12px;
                text-align: justify;
              }
              blockquote {
                border-left: 3px solid #3b82f6;
                padding-left: 15px;
                font-style: italic;
                color: #475569;
                margin: 15px 0;
                background: #f8fafc;
                padding-top: 8px;
                padding-bottom: 8px;
                padding-right: 8px;
                border-radius: 0 4px 4px 0;
              }
              ul, ol {
                margin-bottom: 15px;
                padding-left: 20px;
              }
              li {
                font-size: 10pt;
                margin-bottom: 5px;
              }
              .widget {
                background: #f8fafc;
                border: 1px solid #e2e8f0;
                border-radius: 8px;
                padding: 15px;
                margin-top: 25px;
                margin-bottom: 20px;
                page-break-inside: avoid;
              }
              .widget-title {
                font-size: 10.5pt;
                font-weight: bold;
                text-transform: uppercase;
                letter-spacing: 0.05em;
                margin-bottom: 10px;
                color: #1e293b;
                border-bottom: 1px solid #e2e8f0;
                padding-bottom: 5px;
              }
              .widget-text {
                font-size: 9.5pt;
                color: #334155;
              }
              .footer {
                margin-top: 40px;
                text-align: center;
                font-size: 8pt;
                color: #94a3b8;
                border-top: 1px solid #e2e8f0;
                padding-top: 15px;
              }
            }
          </style>
        </head>
        <body>
          <h1>${article.title}</h1>
          <div class="meta">
            КАТЕГОРИЯ: ${categoryLabels[article.category] || article.category} • 
            ИСТОЧНИК: ${article.isCustom ? 'ИИ Экспресс' : (
              article.source === 'howstuffworks' ? 'HowStuffWorks' :
              article.source === 'sciam' ? 'Scientific American' :
              article.source === 'askabiologist' ? 'Ask A Biologist' :
              article.source === 'futurum' ? 'Futurum Careers' :
              article.source === 'activewild' ? 'Active Wild' :
              article.source === 'natgeokids' ? 'National Geographic Kids' :
              'Popular Science'
            )} • 
            ДАТА: ${formatDate(article.date)} • 
            ВРЕМЯ ЧТЕНИЯ: ${article.readingTime}
          </div>
          
          <img class="hero-image" src="${article.imageUrl}" alt="${article.title}" />
          ${article.imageCaption ? `<div class="caption">${article.imageCaption}</div>` : ''}

          <div class="content">
            ${contentHtml}
          </div>

          ${article.whyItMatters ? `
            <div class="widget">
              <div class="widget-title">💡 Почему это важно</div>
              <div class="widget-text">${article.whyItMatters}</div>
            </div>
          ` : ''}

          ${article.expertQuote && article.expertQuote.text ? `
            <div class="widget">
              <div class="widget-title">💬 Мнение эксперта</div>
              <div class="widget-text">
                <blockquote>«${article.expertQuote.text}»</blockquote>
                <div style="text-align: right; font-size: 9pt; font-weight: bold; color: #475569;">— ${article.expertQuote.author}</div>
              </div>
            </div>
          ` : ''}

          ${article.facts && article.facts.length > 0 ? `
            <div class="widget">
              <div class="widget-title">🧬 Научные факты</div>
              <ul style="margin: 0; padding-left: 20px;">
                ${article.facts.map(f => `<li style="margin-bottom: 6px;">${f}</li>`).join('')}
              </ul>
            </div>
          ` : ''}

          <div class="footer">
            Экспортировано из приложения "Popular Science на русском" • Все права сохранены
          </div>
        </body>
      </html>
    `;

    // Create iframe to print
    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow?.document || iframe.contentDocument;
    if (doc) {
      doc.open();
      doc.write(htmlContent);
      doc.close();

      const images = doc.getElementsByTagName('img');
      let loadedCount = 0;
      const totalImages = images.length;

      const triggerPrint = () => {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
        setTimeout(() => {
          document.body.removeChild(iframe);
        }, 1500);
      };

      if (totalImages === 0) {
        triggerPrint();
      } else {
        for (let i = 0; i < totalImages; i++) {
          const img = images[i];
          if (img.complete) {
            loadedCount++;
            if (loadedCount === totalImages) {
              triggerPrint();
            }
          } else {
            img.addEventListener('load', () => {
              loadedCount++;
              if (loadedCount === totalImages) {
                triggerPrint();
              }
            });
            img.addEventListener('error', () => {
              loadedCount++;
              if (loadedCount === totalImages) {
                triggerPrint();
              }
            });
          }
        }
      }
    }
  };

  // Custom exporter for LIB.UCHEBNIK.ACADEMY
  const handleExportUArticle = async () => {
    setIsExportingUArticle(true);
    try {
      // Helper to map original URLs to asset IDs and base64 content
      const urlToAssetMap: Record<string, { id: string; base64: string; mimeType: string }> = {};
      const assetsList: any[] = [];

      // 1. Fetch main cover image base64 via CORS bypass proxy
      let hasHeroAsset = false;
      let heroBase64 = '';
      let heroMimeType = 'image/jpeg';
      
      try {
        const proxyUrl = `/api/proxy-image?url=${encodeURIComponent(article.imageUrl)}`;
        const response = await fetch(proxyUrl);
        if (response.ok) {
          const result = await response.json();
          if (result.base64) {
            heroBase64 = result.base64;
            heroMimeType = result.contentType || 'image/jpeg';
            hasHeroAsset = true;
            urlToAssetMap[article.imageUrl] = {
              id: 'hero',
              base64: heroBase64,
              mimeType: heroMimeType
            };
            assetsList.push({
              id: 'hero',
              filename: `hero.${heroMimeType.split('/')[1] || 'webp'}`,
              mime_type: heroMimeType,
              data_base64: heroBase64,
              alt: article.title,
              caption: article.imageCaption || article.title
            });
          }
        }
      } catch (e) {
        console.warn('Could not fetch base64 asset for cover image, using absolute HTTPS URL:', e);
      }

      // Find all inline images inside the markdown article.content
      const inlineImageUrls: { url: string; alt: string }[] = [];
      
      // regex for markdown images: ![alt](url)
      const mdImageRegex = /!\[(.*?)\]\((https?:\/\/[^)]+)\)/g;
      let match;
      while ((match = mdImageRegex.exec(article.content)) !== null) {
        inlineImageUrls.push({ url: match[2], alt: match[1] });
      }

      // regex for HTML images: <img src="url" alt="alt" />
      const htmlImageRegex = /<img\s+[^>]*src=["'](https?:\/\/[^"']+)["'][^>]*>/g;
      const htmlAltRegex = /alt=["']([^"']+)["']/;
      let htmlMatch;
      while ((htmlMatch = htmlImageRegex.exec(article.content)) !== null) {
        const url = htmlMatch[1];
        const altMatch = htmlMatch[0].match(htmlAltRegex);
        const alt = altMatch ? altMatch[1] : '';
        inlineImageUrls.push({ url, alt });
      }

      // De-duplicate and filter out main cover imageUrl
      const uniqueInlineImages = inlineImageUrls.filter((item, index, self) => 
        self.findIndex(t => t.url === item.url) === index && item.url !== article.imageUrl
      );

      // 2. Fetch all inline images in parallel
      let assetCounter = 1;
      await Promise.all(uniqueInlineImages.map(async (imgInfo) => {
        try {
          const proxyUrl = `/api/proxy-image?url=${encodeURIComponent(imgInfo.url)}`;
          const response = await fetch(proxyUrl);
          if (response.ok) {
            const result = await response.json();
            if (result.base64) {
              const id = `img-${assetCounter++}`;
              const mime = result.contentType || 'image/jpeg';
              urlToAssetMap[imgInfo.url] = {
                id: id,
                base64: result.base64,
                mimeType: mime
              };
              assetsList.push({
                id: id,
                filename: `${id}.${mime.split('/')[1] || 'jpeg'}`,
                mime_type: mime,
                data_base64: result.base64,
                alt: imgInfo.alt || `Иллюстрация ${assetCounter}`,
                caption: imgInfo.alt || `Иллюстрация ${assetCounter}`
              });
            }
          }
        } catch (e) {
          console.warn(`Could not proxy inline image ${imgInfo.url}:`, e);
        }
      }));

      // 3. Transliteration for precise URL slug matching
      const translit = (str: string): string => {
        const ru: Record<string, string> = {
          'а':'a', 'б':'b', 'в':'v', 'г':'g', 'д':'d', 'е':'e', 'ё':'e', 'ж':'zh', 
          'з':'z', 'и':'i', 'й':'y', 'к':'k', 'л':'l', 'м':'m', 'н':'n', 'о':'o', 
          'п':'p', 'р':'r', 'с':'s', 'т':'t', 'у':'u', 'ф':'f', 'х':'h', 'ц':'c', 
          'ч':'ch', 'ш':'sh', 'щ':'shch', 'ы':'y', 'э':'e', 'ю':'yu', 'я':'ya',
          'ъ':'', 'ь':''
        };
        return str.split('').map(char => {
          const lower = char.toLowerCase();
          return ru[lower] !== undefined ? ru[lower] : lower;
        }).join('');
      };

      const generateSlug = (title: string): string => {
        const transliterated = translit(title);
        return transliterated
          .toLowerCase()
          .replace(/[^a-z0-9-\s]/g, '')
          .trim()
          .replace(/[\s-]+/g, '-');
      };

      const slug = generateSlug(article.title) || 'article';

      // Determine source details
      const sourceTitle = article.isCustom ? 'ИИ Экспресс' : (
        article.source === 'howstuffworks' ? 'HowStuffWorks' :
        article.source === 'sciam' ? 'Scientific American' :
        article.source === 'askabiologist' ? 'Ask A Biologist' :
        article.source === 'futurum' ? 'Futurum Careers' :
        article.source === 'activewild' ? 'Active Wild' :
        article.source === 'natgeokids' ? 'National Geographic Kids' :
        'Popular Science'
      );
      const sourceUrl = article.source === 'howstuffworks' 
        ? `https://science.howstuffworks.com/${article.id}.htm` 
        : article.source === 'sciam'
        ? `https://www.scientificamerican.com/`
        : article.source === 'askabiologist'
        ? `https://askabiologist.asu.edu/`
        : article.source === 'futurum'
        ? `https://futurumcareers.com/`
        : article.source === 'activewild'
        ? `https://www.activewild.com/`
        : article.source === 'natgeokids'
        ? `https://kids.nationalgeographic.com/`
        : `https://www.popsci.com/${article.id}/`;

      // 4. Parse Markdown Content to Blocks with double-newlines split
      const parseMarkdownToBlocks = (markdown: string): any[] => {
        const blocks: any[] = [];
        if (!markdown) return blocks;

        const rawSections = markdown.split(/\n\s*\n+/);

        for (const section of rawSections) {
          const trimmed = section.trim();
          if (!trimmed) continue;

          // Check if it's a markdown image block
          const mdImgMatch = trimmed.match(/^!\[(.*?)\]\((.*?)\)$/);
          if (mdImgMatch) {
            const alt = mdImgMatch[1];
            const originalUrl = mdImgMatch[2];
            const assetInfo = urlToAssetMap[originalUrl];
            blocks.push({
              type: 'image',
              url: assetInfo ? `asset://${assetInfo.id}` : originalUrl,
              alt: alt,
              caption: alt
            });
            continue;
          }

          // Check if it's an HTML img block
          const htmlImgMatch = trimmed.match(/^<img\s+[^>]*src=["']([^"']+)["'][^>]*>$/);
          if (htmlImgMatch) {
            const originalUrl = htmlImgMatch[1];
            const altMatch = trimmed.match(/alt=["']([^"']+)["']/);
            const alt = altMatch ? altMatch[1] : '';
            const assetInfo = urlToAssetMap[originalUrl];
            blocks.push({
              type: 'image',
              url: assetInfo ? `asset://${assetInfo.id}` : originalUrl,
              alt: alt,
              caption: alt
            });
            continue;
          }

          // Heading block
          if (trimmed.startsWith('#')) {
            const match = trimmed.match(/^(#{2,4})\s+(.*)$/);
            if (match) {
              const hashes = match[1];
              const text = match[2].replace(/[\*_`~]/g, '').trim();
              blocks.push({
                type: 'heading',
                level: hashes.length,
                text: text
              });
              continue;
            }
          }

          // Quote block
          if (trimmed.startsWith('>')) {
            const lines = trimmed.split('\n').map(l => l.replace(/^>\s*/, '').trim());
            const fullText = lines.join(' ').replace(/[\*_`~]/g, '').trim();
            blocks.push({
              type: 'quote',
              text: fullText
            });
            continue;
          }

          // Lists block
          const lines = trimmed.split('\n');
          const firstLine = lines[0].trim();
          const isUnordered = firstLine.startsWith('- ') || firstLine.startsWith('* ') || firstLine.startsWith('+ ');
          const isOrdered = /^\d+\.\s+/.test(firstLine);

          if (isUnordered || isOrdered) {
            const items: string[] = [];
            for (const line of lines) {
              const cleanLine = line.trim();
              if (isUnordered) {
                items.push(cleanLine.replace(/^[-*+]\s+/, '').replace(/[\*_`~]/g, '').trim());
              } else if (isOrdered) {
                items.push(cleanLine.replace(/^\d+\.\s+/, '').replace(/[\*_`~]/g, '').trim());
              }
            }
            blocks.push({
              type: 'list',
              ordered: isOrdered,
              items: items.filter(item => item.length > 0)
            });
            continue;
          }

          // Check for inline images inside paragraph sections to split them cleanly
          if (trimmed.includes('![') || trimmed.includes('<img')) {
            const subBlocks: any[] = [];
            const inlineRegex = /(!\[.*?\]\(https?:\/\/[^)]+\)|<img\s+[^>]*src=["']https?:\/\/[^"']+["'][^>]*>)/g;
            const parts = trimmed.split(inlineRegex);

            for (const part of parts) {
              const trimmedPart = part.trim();
              if (!trimmedPart) continue;

              if (trimmedPart.startsWith('![')) {
                const imgM = trimmedPart.match(/!\[(.*?)\]\((.*?)\)/);
                if (imgM) {
                  const alt = imgM[1];
                  const originalUrl = imgM[2];
                  const assetInfo = urlToAssetMap[originalUrl];
                  subBlocks.push({
                    type: 'image',
                    url: assetInfo ? `asset://${assetInfo.id}` : originalUrl,
                    alt: alt,
                    caption: alt
                  });
                }
              } else if (trimmedPart.startsWith('<img')) {
                const srcM = trimmedPart.match(/src=["']([^"']+)["']/);
                const altM = trimmedPart.match(/alt=["']([^"']+)["']/);
                if (srcM) {
                  const originalUrl = srcM[1];
                  const alt = altM ? altM[1] : '';
                  const assetInfo = urlToAssetMap[originalUrl];
                  subBlocks.push({
                    type: 'image',
                    url: assetInfo ? `asset://${assetInfo.id}` : originalUrl,
                    alt: alt,
                    caption: alt
                  });
                }
              } else {
                subBlocks.push({
                  type: 'paragraph',
                  text: trimmedPart.replace(/[\*_`~]/g, '').trim()
                });
              }
            }

            if (subBlocks.length > 0) {
              blocks.push(...subBlocks);
              continue;
            }
          }

          // Normal Paragraph block
          const cleanParagraph = trimmed.replace(/[\*_`~]/g, '').trim();
          blocks.push({
            type: 'paragraph',
            text: cleanParagraph
          });
        }

        return blocks;
      };

      const parsedBlocks = parseMarkdownToBlocks(article.content);
      const finalBlocks = [...parsedBlocks];

      // Insert cover image block after the first paragraph block (satisfying Rule 5 & 6)
      const coverImageBlock = {
        type: 'image',
        url: hasHeroAsset ? 'asset://hero' : article.imageUrl,
        alt: article.title,
        caption: article.imageCaption || article.title
      };

      let coverInserted = false;
      for (let i = 0; i < finalBlocks.length; i++) {
        if (finalBlocks[i].type === 'paragraph') {
          finalBlocks.splice(i + 1, 0, coverImageBlock);
          coverInserted = true;
          break;
        }
      }
      if (!coverInserted) {
        finalBlocks.unshift(coverImageBlock);
      }

      // Append Expert Quote as quote block
      if (article.expertQuote && article.expertQuote.text) {
        finalBlocks.push({
          type: 'quote',
          text: `«${article.expertQuote.text}»`,
          caption: article.expertQuote.author
        });
      }

      // Append "Why It Matters" as callout block
      if (article.whyItMatters) {
        finalBlocks.push({
          type: 'callout',
          tone: 'info',
          title: 'Почему это важно',
          text: article.whyItMatters
        });
      }

      // Append Quick Facts as list
      if (article.facts && article.facts.length > 0) {
        finalBlocks.push({
          type: 'list',
          ordered: false,
          items: article.facts
        });
      }

      // Create Q&A FAQ items
      const faqItems = [
        {
          question: 'В чём заключается научная суть данного материала?',
          answer: article.summary
        }
      ];

      if (article.whyItMatters) {
        faqItems.push({
          question: 'Почему это открытие важно для общества?',
          answer: article.whyItMatters
        });
      }

      // Append FAQ block at the end of content blocks
      finalBlocks.push({
        type: 'faq',
        items: faqItems
      });

      // 5. Construct the complete schema v1 JSON document (Rules 1-15)
      const jsonDocument = {
        format: 'lib.uchebnik.academy.article',
        version: 1,
        article: {
          title: article.title,
          subtitle: '',
          excerpt: article.summary,
          source_url: sourceUrl,
          source_title: sourceTitle,
          category_id: null,
          difficulty_level: 'middle',
          content: {
            version: 1,
            blocks: finalBlocks
          },
          seo: {
            title: `${article.title} — Научные статьи на LIB.UCHEBNIK.ACADEMY`,
            description: article.summary.substring(0, 310),
            h1: article.title,
            canonical_url: sourceUrl,
            og_title: article.title,
            og_description: article.summary.substring(0, 310)
          },
          faq: faqItems,
          cover_asset_id: hasHeroAsset ? 'hero' : null,
          og_asset_id: hasHeroAsset ? 'hero' : null
        },
        assets: assetsList
      };

      // 6. Download the formatted JSON file
      const blob = new Blob([JSON.stringify(jsonDocument, null, 2)], { type: 'application/json;charset=utf-8;' });
      const downloadUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.setAttribute('download', `${slug}-ru.uarticle.json`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error('Error preparing uarticle export:', error);
      alert('Произошла ошибка при подготовке файла экспорта. Пожалуйста, попробуйте еще раз.');
    } finally {
      setIsExportingUArticle(false);
    }
  };

  if (isGenerating) {
    return (
      <div id="loader-view" className="flex flex-col items-center justify-center py-20 text-center px-4">
        <div className="w-16 h-16 border-4 border-slate-100 border-t-blue-600 rounded-full animate-spin mb-6"></div>
        <h3 className="text-xl font-semibold text-slate-800 mb-2">Загрузка перевода статьи...</h3>
        <p className="text-slate-500 text-sm max-w-md">
          ИИ Gemini переводит оригинальный материал Popular Science на русский язык, структурирует его разделы и подбирает научные комментарии экспертов.
        </p>
      </div>
    );
  }

  return (
    <div id={`article-view-${article.id}`} className="print-container max-w-4xl mx-auto px-4 md:px-6 py-6 pb-20">
      
      {/* Navigation & Action Bar */}
      <div className="no-print flex items-center justify-between mb-8 border-b border-slate-100 pb-4">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-slate-600 hover:text-blue-600 text-sm font-semibold transition-colors group cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 transform group-hover:-translate-x-1 transition-transform" />
          Назад к списку
        </button>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsBookmarked(!isBookmarked)}
            className={`p-2.5 rounded-full border transition-all cursor-pointer ${
              isBookmarked 
                ? 'bg-amber-50 border-amber-200 text-amber-600' 
                : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Bookmark className="w-4 h-4 fill-current" style={{ fillOpacity: isBookmarked ? 1 : 0 }} />
          </button>

          <div className="relative">
            <button
              onClick={handleShare}
              className="p-2.5 rounded-full border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 transition-all cursor-pointer"
            >
              <Share2 className="w-4 h-4" />
            </button>
            {showShareTooltip && (
              <span className="absolute right-0 top-12 bg-slate-800 text-white text-[11px] font-mono px-2 py-1 rounded shadow-lg whitespace-nowrap z-10 animate-bounce">
                Ссылка скопирована!
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Article Header */}
      <div className="mb-6">
        <div className="flex flex-wrap gap-2.5 items-center text-xs font-semibold text-slate-400 mb-4 font-mono uppercase tracking-wider">
          <span className="px-2.5 py-0.5 rounded bg-slate-100 text-slate-600">
            {categoryLabels[article.category] || 'Статья'}
          </span>
          <span>•</span>
          <span className="px-2.5 py-0.5 rounded bg-blue-50 text-blue-700">
            {article.isCustom ? 'ИИ Экспресс' : (
              article.source === 'howstuffworks' ? 'HowStuffWorks' :
              article.source === 'sciam' ? 'Scientific American' :
              article.source === 'askabiologist' ? 'Ask A Biologist' :
              article.source === 'futurum' ? 'Futurum Careers' :
              article.source === 'activewild' ? 'Active Wild' :
              article.source === 'natgeokids' ? 'National Geographic Kids' :
              'Popular Science'
            )}
          </span>
          <span>•</span>
          <span className="flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5" />
            {formatDate(article.date)}
          </span>
          <span>•</span>
          <span className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" />
            Время чтения: {article.readingTime}
          </span>
        </div>

        <h1 className="text-2xl md:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight mb-4">
          {article.title}
        </h1>
      </div>

      {/* Hero Image */}
      <div className="mb-8 rounded-xl overflow-hidden border border-slate-100 shadow-sm print-image-block">
        <img
          src={article.imageUrl}
          alt={article.title}
          referrerPolicy="no-referrer"
          className="w-full h-auto max-h-[480px] object-cover"
        />
        {article.imageCaption && (
          <div className="bg-slate-50 px-4 py-3 border-t border-slate-100 text-xs text-slate-500 font-mono italic flex items-start gap-2">
            <Info className="w-4 h-4 text-slate-400 flex-shrink-0 mt-0.5" />
            <span>{article.imageCaption}</span>
          </div>
        )}
      </div>

      {/* Main Body Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left/Main Column: Article content */}
        <div className="lg:col-span-8 space-y-6">
          <div className="prose prose-slate max-w-none">
            <Markdown
              components={{
                h2: ({children}) => <h2 className="text-xl md:text-2xl font-bold text-slate-800 mt-8 mb-4 border-b border-slate-100 pb-2 flex items-center gap-2">{children}</h2>,
                p: ({children}) => <p className="text-base text-slate-600 leading-relaxed mb-5 font-sans">{children}</p>,
                ul: ({children}) => <ul className="list-disc pl-5 mb-5 text-slate-600 space-y-1.5 font-sans">{children}</ul>,
                ol: ({children}) => <ol className="list-decimal pl-5 mb-5 text-slate-600 space-y-1.5 font-sans">{children}</ol>,
                li: ({children}) => <li className="leading-relaxed text-sm">{children}</li>,
                strong: ({children}) => <strong className="font-semibold text-slate-800">{children}</strong>,
                blockquote: ({children}) => <blockquote className="border-l-4 border-blue-500 pl-4 italic text-slate-500 my-4 bg-slate-50 py-1 pr-2 rounded-r">{children}</blockquote>
              }}
            >
              {article.content}
            </Markdown>
          </div>

          {/* Image Gallery for multiple images */}
          {article.images && article.images.length > 0 && (
            <div className="mt-8 pt-8 border-t border-slate-100">
              <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                <Image className="w-5 h-5 text-blue-500" />
                Галерея иллюстраций ({article.images.length + 1})
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {article.images.map((img, idx) => {
                  const caption = article.imageCaptions && article.imageCaptions[idx] 
                    ? article.imageCaptions[idx] 
                    : `Дополнительное изображение ${idx + 1}`;
                  return (
                    <div key={idx} className="rounded-xl overflow-hidden border border-slate-100 shadow-sm bg-white flex flex-col h-full">
                      <img
                        src={img}
                        alt={caption}
                        referrerPolicy="no-referrer"
                        className="w-full h-48 object-cover hover:scale-102 transition-transform duration-300"
                      />
                      <p className="p-3 bg-slate-50 text-[11px] text-slate-500 font-sans italic border-t border-slate-100 flex-1">
                        {caption}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Export Action Buttons Section (no-print) */}
          <div className="no-print mt-12 p-6 border border-slate-100 bg-slate-50/50 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <h4 className="text-sm font-bold text-slate-800">Сохранить этот перевод</h4>
              <p className="text-xs text-slate-500">Экспортируйте статью в удобный формат для чтения офлайн.</p>
            </div>
            <div className="flex flex-wrap gap-2.5 w-full sm:w-auto justify-end">
              <button
                onClick={handleExportHTML}
                className="flex-grow sm:flex-grow-0 px-4 py-2.5 text-xs font-semibold bg-white border border-slate-200 hover:border-slate-300 text-slate-700 rounded-xl shadow-sm transition-all cursor-pointer flex items-center justify-center gap-2 hover:bg-slate-50"
              >
                <Download className="w-3.5 h-3.5" />
                Экспорт HTML
              </button>
              <button
                onClick={handleExportPDF}
                className="flex-grow sm:flex-grow-0 px-4 py-2.5 text-xs font-semibold bg-white border border-slate-200 hover:border-slate-300 text-slate-700 rounded-xl shadow-sm transition-all cursor-pointer flex items-center justify-center gap-2 hover:bg-slate-50"
              >
                <FileText className="w-3.5 h-3.5" />
                Экспорт PDF
              </button>
              <button
                onClick={handleExportUArticle}
                disabled={isExportingUArticle}
                className={`flex-grow sm:flex-grow-0 px-4 py-2.5 text-xs font-semibold text-white rounded-xl shadow-sm transition-all cursor-pointer flex items-center justify-center gap-2 ${
                  isExportingUArticle 
                    ? 'bg-blue-400 cursor-not-allowed' 
                    : 'bg-blue-600 hover:bg-blue-700'
                }`}
              >
                {isExportingUArticle ? (
                  <>
                    <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Экспортируем...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5" />
                    Экспорт для LIB.UCHEBNIK.ACADEMY
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Sidebar widgets */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* "Why It Matters" widget */}
          {article.whyItMatters && (
            <div className="bg-gradient-to-br from-amber-50 to-orange-50/50 border border-amber-100 rounded-xl p-5 shadow-sm">
              <h4 className="text-amber-800 font-bold text-xs uppercase tracking-wider mb-3 flex items-center gap-1.5 font-mono">
                <Lightbulb className="w-4 h-4 text-amber-600" />
                Почему это важно
              </h4>
              <p className="text-sm text-amber-950/80 leading-relaxed font-sans">
                {article.whyItMatters}
              </p>
            </div>
          )}

          {/* "Expert Opinion" widget */}
          {article.expertQuote && article.expertQuote.text && (
            <div className="bg-white border border-slate-100 rounded-xl p-5 shadow-sm">
              <h4 className="text-slate-800 font-bold text-xs uppercase tracking-wider mb-3.5 flex items-center gap-1.5 font-mono border-b border-slate-50 pb-2">
                <MessageSquare className="w-4 h-4 text-blue-500" />
                Мнение эксперта
              </h4>
              <blockquote className="text-sm italic text-slate-600 leading-relaxed mb-4">
                «{article.expertQuote.text}»
              </blockquote>
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 font-bold text-xs uppercase font-mono">
                  {article.expertQuote.author.slice(0, 2)}
                </div>
                <div>
                  <h5 className="text-[11px] font-semibold text-slate-800 leading-tight">
                    {article.expertQuote.author}
                  </h5>
                </div>
              </div>
            </div>
          )}

          {/* "Quick Facts" widget */}
          {article.facts && article.facts.length > 0 && (
            <div className="bg-slate-50 border border-slate-200/60 rounded-xl p-5 shadow-sm">
              <h4 className="text-slate-700 font-bold text-xs uppercase tracking-wider mb-4 flex items-center gap-1.5 font-mono">
                <Sparkles className="w-4 h-4 text-purple-500" />
                Научные факты
              </h4>
              <ul className="space-y-3.5">
                {article.facts.map((fact, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-xs text-slate-600 leading-relaxed">
                    <CheckCircle2 className="w-4 h-4 text-purple-500 mt-0.5 flex-shrink-0" />
                    <span>{fact}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

        </div>

      </div>
    </div>
  );
};
