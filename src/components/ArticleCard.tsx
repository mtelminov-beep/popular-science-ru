import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Clock, Calendar, ChevronRight, ImageOff } from 'lucide-react';
import { Article } from '../types';

interface ArticleCardProps {
  article: Article;
  onClick: () => void;
}

const categoryColors: Record<string, { bg: string; text: string; label: string }> = {
  science: { bg: 'bg-emerald-50 text-emerald-700 border-emerald-200/50', text: 'text-emerald-700', label: 'Наука' },
  archaeology: { bg: 'bg-amber-50 text-amber-700 border-amber-200/50', text: 'text-amber-700', label: 'Археология' },
  biology: { bg: 'bg-teal-50 text-teal-700 border-teal-200/50', text: 'text-teal-700', label: 'Биология' },
  dinosaurs: { bg: 'bg-orange-50 text-orange-700 border-orange-200/50', text: 'text-orange-700', label: 'Динозавры' },
  physics: { bg: 'bg-cyan-50 text-cyan-700 border-cyan-200/50', text: 'text-cyan-700', label: 'Физика' },
  space: { bg: 'bg-purple-50 text-purple-700 border-purple-200/50', text: 'text-purple-700', label: 'Космос' },
  science_fiction: { bg: 'bg-fuchsia-50 text-fuchsia-700 border-fuchsia-200/50', text: 'text-fuchsia-700', label: 'Научная фантастика' },
  ask_us_anything: { bg: 'bg-rose-50 text-rose-700 border-rose-200/50', text: 'text-rose-700', label: 'Вопросы и ответы' },
  weird_facts: { bg: 'bg-lime-50 text-lime-800 border-lime-200/50', text: 'text-lime-800', label: 'Странные факты' },
  life_science: { bg: 'bg-emerald-50 text-emerald-800 border-emerald-200/50', text: 'text-emerald-800', label: 'Науки о жизни' },
  earth_science: { bg: 'bg-amber-100 text-amber-900 border-amber-300/40', text: 'text-amber-900', label: 'Науки о Земле' },
  
  technology: { bg: 'bg-blue-50 text-blue-700 border-blue-200/50', text: 'text-blue-700', label: 'Технологии' },
  ai_robotics: { bg: 'bg-indigo-50 text-indigo-700 border-indigo-200/50', text: 'text-indigo-700', label: 'ИИ и Роботы' },
  aviation_spaceflight: { bg: 'bg-sky-50 text-sky-700 border-sky-200/50', text: 'text-sky-700', label: 'Авиация и Космос' },
  clean_energy: { bg: 'bg-emerald-50 text-emerald-800 border-emerald-200/50', text: 'text-emerald-800', label: 'Чистая энергетика' },
  engineering: { bg: 'bg-slate-100 text-slate-800 border-slate-300/40', text: 'text-slate-800', label: 'Инженерия' },
  
  diy: { bg: 'bg-yellow-50 text-yellow-800 border-yellow-200/50', text: 'text-yellow-800', label: 'Своими руками' },
  electronics: { bg: 'bg-red-50 text-red-700 border-red-200/50', text: 'text-red-700', label: 'Электроника' },
  diy_workshop: { bg: 'bg-stone-50 text-stone-700 border-stone-200/50', text: 'text-stone-700', label: 'Мастерская' },
  
  gear: { bg: 'bg-indigo-50 text-indigo-800 border-indigo-200/50', text: 'text-indigo-800', label: 'Гаджеты' },
  outdoor_survival: { bg: 'bg-emerald-50 text-emerald-900 border-emerald-200/50', text: 'text-emerald-900', label: 'Снаряжение' },
  consumer_tech: { bg: 'bg-violet-50 text-violet-700 border-violet-200/50', text: 'text-violet-700', label: 'Потребительская техника' }
};

const getProxiedImageUrl = (url: string) => {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return `/api/proxy-image?url=${encodeURIComponent(url)}&raw=true`;
  }
  return url;
};

export const ArticleCard: React.FC<ArticleCardProps> = ({ article, onClick }) => {
  const badge = categoryColors[article.category] || { bg: 'bg-gray-50 text-gray-700 border-gray-200', text: 'text-gray-700', label: 'Статья' };
  const [imageFailed, setImageFailed] = useState(false);

  // Format Russian date display gracefully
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

  return (
    <motion.div
      id={`card-${article.id}`}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      onClick={onClick}
      className="group cursor-pointer bg-white rounded-xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow overflow-hidden flex flex-col h-full"
    >
      {/* Article Image Frame */}
      <div className="relative h-48 w-full overflow-hidden bg-slate-100">
        {!imageFailed && article.imageUrl ? (
          <img
            src={getProxiedImageUrl(article.imageUrl)}
            alt={article.title}
            referrerPolicy="no-referrer"
            onError={() => setImageFailed(true)}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-slate-100 via-blue-50 to-slate-200 text-slate-400">
            <ImageOff className="w-7 h-7" />
            <span className="text-[10px] font-mono uppercase tracking-wider">Обложка недоступна</span>
          </div>
        )}
        <div className="absolute top-3 left-3 flex gap-2">
          <span className={`px-2.5 py-1 text-xs font-semibold rounded-full border ${badge.bg} shadow-sm backdrop-blur-sm`}>
            {badge.label}
          </span>
          {article.isCustom && (
            <span className="px-2.5 py-1 text-xs font-semibold rounded-full border border-purple-200 bg-purple-50 text-purple-700 shadow-sm">
              ИИ Экспресс
            </span>
          )}
        </div>
      </div>

      {/* Card Metadata & Content */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-4 text-[11px] font-mono text-slate-400 mb-2.5">
            <span className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" />
              {formatDate(article.date)}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              {article.readingTime}
            </span>
          </div>

          <h3 className="text-base font-semibold text-slate-800 leading-snug group-hover:text-blue-600 transition-colors line-clamp-2 mb-2">
            {article.title}
          </h3>

          <p className="text-xs text-slate-500 line-clamp-3 leading-relaxed mb-4">
            {article.summary}
          </p>
        </div>

        <div className="pt-3 border-t border-slate-50 flex items-center justify-between text-xs font-medium text-slate-600 group-hover:text-blue-600 transition-colors">
          <span className="text-[11px] uppercase tracking-wider text-slate-400 group-hover:text-blue-500 font-semibold font-mono">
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
          <span className="flex items-center gap-0.5 text-blue-500 font-semibold">
            Читать
            <ChevronRight className="w-4 h-4 transform group-hover:translate-x-0.5 transition-transform" />
          </span>
        </div>
      </div>
    </motion.div>
  );
};
