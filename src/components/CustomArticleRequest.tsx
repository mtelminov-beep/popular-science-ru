import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, X, PlusCircle, AlertCircle, RefreshCw } from 'lucide-react';
import { ArticleCategory, FullArticle } from '../types';

interface CustomArticleRequestProps {
  onSuccess: (newArticle: FullArticle) => void;
  onClose: () => void;
}

export const CustomArticleRequest: React.FC<CustomArticleRequestProps> = ({ onSuccess, onClose }) => {
  const [topic, setTopic] = useState('');
  const [category, setCategory] = useState<ArticleCategory>('science');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loadingStep, setLoadingStep] = useState(0);

  const steps = [
    'Опрашиваем ИИ-экспертов в выбранной сфере...',
    'Пишем увлекательное вступление в стиле PopSci...',
    'Структурируем подробное научное объяснение и добавляем заголовки...',
    'Подбираем удивительные научные факты и цифры...',
    'Иллюстрируем статью яркой научной фотографией...'
  ];

  React.useEffect(() => {
    let interval: NodeJS.Timeout;
    if (loading) {
      interval = setInterval(() => {
        setLoadingStep((prev) => (prev + 1) % steps.length);
      }, 3500);
    }
    return () => clearInterval(interval);
  }, [loading]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) return;

    setLoading(true);
    setError(null);
    setLoadingStep(0);

    try {
      const response = await fetch('/api/articles/custom', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ topic, category }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Произошла ошибка при генерации статьи.');
      }

      onSuccess(data);
    } catch (err: any) {
      setError(err.message || 'Ошибка сети. Проверьте подключение к серверу.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="custom-article-modal" className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white rounded-2xl shadow-xl border border-slate-100 max-w-lg w-full overflow-hidden"
      >
        {/* Modal Header */}
        <div className="bg-slate-950 p-6 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-400 animate-pulse" />
            <h3 className="font-bold text-lg font-sans">Запросить ИИ-статью</h3>
          </div>
          <button
            onClick={onClose}
            disabled={loading}
            className="text-slate-400 hover:text-white transition-colors cursor-pointer disabled:opacity-50"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6">
          <AnimatePresence mode="wait">
            {!loading ? (
              <motion.form
                key="form"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onSubmit={handleSubmit}
                className="space-y-5"
              >
                <p className="text-xs text-slate-500 leading-relaxed">
                  Введите любую тему, гипотезу или вопрос. ИИ Gemini сгенерирует подробный научно-популярный лонгрид на русском языке в фирменной верстке Popular Science, включая экспертную оценку и инфографику.
                </p>

                {/* Input topic */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2 font-mono">
                    Научная тема или заголовок
                  </label>
                  <input
                    type="text"
                    required
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    placeholder="Например: Как квантовый интернет изменит криптографию к 2030 году"
                    className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition-all placeholder:text-slate-400 text-slate-800"
                  />
                </div>

                {/* Category select */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2 font-mono">
                    Раздел журнала
                  </label>
                  <div className="grid grid-cols-2 gap-2.5">
                    {[
                      { id: 'science', label: 'Наука' },
                      { id: 'technology', label: 'Технологии' },
                      { id: 'diy', label: 'Своими руками' },
                      { id: 'gear', label: 'Гаджеты' }
                    ].map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setCategory(cat.id as ArticleCategory)}
                        className={`px-3 py-2.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer text-center ${
                          category === cat.id
                            ? 'bg-blue-600 border-blue-600 text-white shadow-sm'
                            : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        {cat.label}
                      </button>
                    ))}
                  </div>
                </div>

                {error && (
                  <div className="p-3 bg-red-50 border border-red-100 rounded-xl text-xs text-red-600 flex items-start gap-2 animate-shake">
                    <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                {/* Actions */}
                <div className="pt-2 flex items-center justify-end gap-3 border-t border-slate-50">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2.5 border border-slate-200 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    Отмена
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 transition-colors cursor-pointer flex items-center gap-1.5 shadow-sm"
                  >
                    <PlusCircle className="w-4 h-4 text-amber-400" />
                    Создать статью
                  </button>
                </div>
              </motion.form>
            ) : (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center justify-center py-8 text-center"
              >
                <div className="relative w-16 h-16 mb-6">
                  <div className="absolute inset-0 border-4 border-slate-100 rounded-full"></div>
                  <div className="absolute inset-0 border-4 border-t-blue-600 rounded-full animate-spin"></div>
                  <Sparkles className="absolute inset-0 m-auto w-6 h-6 text-amber-500 animate-pulse" />
                </div>
                
                <h4 className="text-base font-bold text-slate-800 mb-1">Синтез новой статьи ИИ...</h4>
                
                <div className="h-6 flex items-center justify-center overflow-hidden w-full max-w-xs mx-auto">
                  <AnimatePresence mode="wait">
                    <motion.p
                      key={loadingStep}
                      initial={{ y: 15, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      exit={{ y: -15, opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      className="text-xs text-blue-600 font-medium whitespace-nowrap"
                    >
                      {steps[loadingStep]}
                    </motion.p>
                  </AnimatePresence>
                </div>

                <p className="text-[11px] text-slate-400 mt-6 max-w-[280px]">
                  Обычно процесс генерации занимает 10-15 секунд. Пожалуйста, не закрывайте это окно.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
};
