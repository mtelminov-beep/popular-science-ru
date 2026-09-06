import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, Search, Compass, Cpu, Wrench, 
  Tv, Layers, RefreshCw, Clock, AlertCircle, BookOpen,
  Database, ChevronDown, CheckCircle, ArrowRight
} from 'lucide-react';
import { Article, FullArticle, ArticleCategory } from './types';
import { ArticleCard } from './components/ArticleCard';
import { ArticleView } from './components/ArticleView';
import { CustomArticleRequest } from './components/CustomArticleRequest';

// Type helper for navigation
type NavTab = 'feed' | 'bank';

interface CategoryGroup {
  label: string;
  icon: any;
  subcategories: { id: ArticleCategory; label: string }[];
}

// Map parent categories to their respective list of independent subcategories
const categoryGroups: Record<string, CategoryGroup> = {
  science: {
    label: 'Наука',
    icon: Compass,
    subcategories: [
      { id: 'science', label: 'Наука (Общее)' },
      { id: 'archaeology', label: 'Археология' },
      { id: 'biology', label: 'Биология' },
      { id: 'dinosaurs', label: 'Динозавры' },
      { id: 'physics', label: 'Физика' },
      { id: 'space', label: 'Космос' },
      { id: 'science_fiction', label: 'Научная фантастика' },
      { id: 'ask_us_anything', label: 'Вопросы и ответы' },
      { id: 'weird_facts', label: 'Странные факты' },
      { id: 'life_science', label: 'Науки о жизни' },
      { id: 'earth_science', label: 'Науки о Земле' },
    ]
  },
  technology: {
    label: 'Технологии',
    icon: Cpu,
    subcategories: [
      { id: 'technology', label: 'Технологии (Общее)' },
      { id: 'ai_robotics', label: 'ИИ и Роботы' },
      { id: 'aviation_spaceflight', label: 'Авиация и Космос' },
      { id: 'clean_energy', label: 'Чистая энергетика' },
      { id: 'engineering', label: 'Инженерия' },
    ]
  },
  diy: {
    label: 'Своими руками',
    icon: Wrench,
    subcategories: [
      { id: 'diy', label: 'Своими руками (Общее)' },
      { id: 'electronics', label: 'Электроника' },
      { id: 'diy_workshop', label: 'Мастерская' },
    ]
  },
  gear: {
    label: 'Гаджеты',
    icon: Tv,
    subcategories: [
      { id: 'gear', label: 'Гаджеты (Общее)' },
      { id: 'outdoor_survival', label: 'Снаряжение' },
      { id: 'consumer_tech', label: 'Потребительская техника' },
    ]
  }
};

export default function App() {
  // Main view modes: 'feed' (general/filtered articles) or 'bank' (saved articles)
  const [activeTab, setActiveTab] = useState<NavTab>('feed');
  const [articles, setArticles] = useState<Article[]>([]);
  const [bankArticles, setBankArticles] = useState<Article[]>([]);
  
  // Current filtering states
  const [activeParentCategory, setActiveParentCategory] = useState<string | 'all'>('all');
  const [selectedSubcategory, setSelectedSubcategory] = useState<ArticleCategory | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Reading mode
  const [selectedArticle, setSelectedArticle] = useState<FullArticle | null>(null);
  
  // UI Loading/feedback states
  const [loading, setLoading] = useState(true);
  const [loadingArticle, setLoadingArticle] = useState(false);
  const [updatingSection, setUpdatingSection] = useState(false);
  const [importingResources, setImportingResources] = useState(false);
  const [updateSuccessMsg, setUpdateSuccessMsg] = useState<string | null>(null);
  const [showCustomModal, setShowCustomModal] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Real-time system clock
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    fetchArticles();
    fetchBankArticles();
    
    // Clock interval tick
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    
    return () => clearInterval(timer);
  }, []);

  const fetchArticles = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/articles');
      if (!response.ok) {
        throw new Error('Не удалось загрузить статьи с сервера.');
      }
      const data = await response.json();
      setArticles(data);
    } catch (err: any) {
      setError(err.message || 'Ошибка подключения к серверу.');
    } finally {
      setLoading(false);
    }
  };

  const fetchBankArticles = async () => {
    try {
      const response = await fetch('/api/articles/bank');
      if (response.ok) {
        const data = await response.json();
        setBankArticles(data);
      }
    } catch (err) {
      console.error('Failed to pre-fetch bank articles:', err);
    }
  };

  const handleSelectParentCategory = (parent: string | 'all') => {
    setActiveParentCategory(parent);
    if (parent === 'all') {
      setSelectedSubcategory('all');
    } else {
      // Auto-select the first subcategory in the group as default
      const defaultSub = categoryGroups[parent].subcategories[0].id;
      setSelectedSubcategory(defaultSub);
    }
  };

  const handleOpenArticle = async (articleId: string) => {
    setLoadingArticle(true);
    try {
      const response = await fetch(`/api/articles/${articleId}`);
      if (!response.ok) {
        throw new Error('Не удалось получить содержание статьи.');
      }
      const data = await response.json();
      setSelectedArticle(data);
      
      // Re-fetch bank to make sure it includes this newly opened article instantly
      fetchBankArticles();
    } catch (err: any) {
      alert(err.message || 'Ошибка при загрузке статьи.');
    } finally {
      setLoadingArticle(false);
    }
  };

  // Triggers manual update for the active section/category
  const handleLoadUpdates = async () => {
    // Determine target category for updates
    let targetCat: ArticleCategory = 'science';
    if (selectedSubcategory !== 'all') {
      targetCat = selectedSubcategory;
    } else if (activeParentCategory !== 'all') {
      targetCat = categoryGroups[activeParentCategory].subcategories[0].id;
    }

    setUpdatingSection(true);
    try {
      const response = await fetch('/api/articles/generate-update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ category: targetCat })
      });

      if (!response.ok) {
        throw new Error('Ошибка при генерации обновления.');
      }

      const newArticle: FullArticle & { alreadyExists?: boolean } = await response.json();
      
      const catLabel = categoryGroups[activeParentCategory === 'all' ? 'science' : activeParentCategory]
        ?.subcategories.find(s => s.id === targetCat)?.label || 'Раздел';

      if (newArticle.alreadyExists) {
        setUpdateSuccessMsg(`Все статьи в разделе "${catLabel}" уже актуальны!`);
        setTimeout(() => setUpdateSuccessMsg(null), 4000);
      } else {
        let added = false;
        // Update local feed
        setArticles(prev => {
          const exists = prev.some(a => a.id === newArticle.id || a.title.trim().toLowerCase() === newArticle.title.trim().toLowerCase());
          if (exists) {
            return prev;
          }
          added = true;
          const { content, whyItMatters, expertQuote, facts, ...baseInfo } = newArticle;
          return [baseInfo, ...prev];
        });

        if (added) {
          setUpdateSuccessMsg(`Успешно загружены обновления для раздела "${catLabel}"!`);
        } else {
          setUpdateSuccessMsg(`Все статьи в разделе "${catLabel}" уже актуальны!`);
        }
        setTimeout(() => setUpdateSuccessMsg(null), 4000);
      }
      
      // Update bank in background
      fetchBankArticles();
    } catch (err: any) {
      alert('Не удалось загрузить обновления: ' + err.message);
    } finally {
      setUpdatingSection(false);
    }
  };

  const handleImportAllResources = async () => {
    setImportingResources(true);
    try {
      const response = await fetch('/api/articles/generate-all-resources', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });

      if (!response.ok) {
        throw new Error('Ошибка при пакетном импорте материалов.');
      }

      const data = await response.json();
      if (data.success) {
        setUpdateSuccessMsg(data.message || 'Материалы со всех ресурсов успешно добавлены!');
        setTimeout(() => setUpdateSuccessMsg(null), 5000);
        
        // Refresh feed and bank articles
        fetchArticles();
        fetchBankArticles();
      } else {
        setUpdateSuccessMsg('Все новые материалы уже добавлены в ленту!');
        setTimeout(() => setUpdateSuccessMsg(null), 4000);
      }
    } catch (err: any) {
      alert('Не удалось импортировать все материалы: ' + err.message);
    } finally {
      setImportingResources(false);
    }
  };

  const handleCustomArticleSuccess = (newArticle: FullArticle) => {
    // Add new custom article to local state list
    setArticles((prev) => {
      const { content, whyItMatters, expertQuote, facts, ...baseInfo } = newArticle;
      return [baseInfo, ...prev];
    });
    
    // Auto open it
    setSelectedArticle(newArticle);
    setShowCustomModal(false);
    
    // Update bank
    fetchBankArticles();
  };

  const handleClearCache = async () => {
    try {
      const res = await fetch('/api/articles/clear-cache', { method: 'POST' });
      if (res.ok) {
        setBankArticles([]);
        setSelectedArticle(null);
        setUpdateSuccessMsg('Кэш переводов и Банк статей очищены. Каждое нажатие на статью переведет её заново!');
        setTimeout(() => setUpdateSuccessMsg(null), 4000);
      }
    } catch (err) {
      console.error('Failed to clear cache:', err);
    }
  };

  // Switch tabs (Feed vs Article Bank)
  const handleTabChange = (tab: NavTab) => {
    setActiveTab(tab);
    setSelectedArticle(null);
    if (tab === 'bank') {
      fetchBankArticles();
    }
  };

  // Filtering Logic
  const sourceList = activeTab === 'feed' ? articles : bankArticles;

  const filteredArticles = sourceList.filter((art) => {
    // Category checks
    let matchesCategory = true;
    if (activeTab === 'feed') {
      if (activeParentCategory !== 'all') {
        if (selectedSubcategory === 'all') {
          // Matches any subcategory in the active parent group
          const allowedSubs = categoryGroups[activeParentCategory].subcategories.map(s => s.id);
          matchesCategory = allowedSubs.includes(art.category);
        } else {
          matchesCategory = art.category === selectedSubcategory;
        }
      }
    }

    // Search query checks (checks Russian title and summary)
    const matchesSearch = 
      art.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
      art.summary.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col antialiased">
      
      {/* Editorial Top Bar (Header) */}
      <header className="no-print bg-slate-950 border-b border-slate-900 text-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-4 flex flex-col md:flex-row items-center justify-between gap-4">
          
          {/* Logo Brand Frame */}
          <div className="flex flex-col items-center md:items-start text-center md:text-left">
            <div className="flex items-center gap-2">
              <BookOpen className="w-6 h-6 text-blue-500" />
              <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-slate-400 font-mono">
                PopSci Синдикат
              </span>
            </div>
            <h1 className="text-xl md:text-2xl font-extrabold tracking-tight text-white uppercase font-display mt-0.5">
              Популярная Наука
            </h1>
            <p className="text-[10px] font-mono text-slate-500 uppercase tracking-wider mt-0.5">
              Новости • Открытия • Технологии на русском языке
            </p>
          </div>

          {/* System Info / Live clock / Tab toggles */}
          <div className="flex flex-wrap items-center justify-center md:justify-end gap-3 font-mono text-[11px]">
            
            {/* Live Clock indicator */}
            <div className="flex items-center gap-1.5 bg-slate-900/60 border border-slate-800/80 rounded-xl px-3 py-1.5 text-slate-400">
              <Clock className="w-3.5 h-3.5 text-blue-400 animate-pulse" />
              <span>{currentTime.toLocaleTimeString('ru-RU')}</span>
            </div>

            {/* General Database Count */}
            <div className="bg-slate-900/60 border border-slate-800/80 rounded-xl px-3 py-1.5 text-slate-400">
              <span className="text-slate-500">Лента:</span>{' '}
              <span className="text-blue-400 font-bold">{articles.length}</span>
            </div>

            {/* Bank Saved Count */}
            <div className="bg-slate-900/60 border border-slate-800/80 rounded-xl px-3 py-1.5 text-slate-400">
              <span className="text-slate-500">Банк:</span>{' '}
              <span className="text-emerald-400 font-bold">{bankArticles.length}</span>
            </div>
          </div>
        </div>

        {/* Core Navigation Header (Main Menu Tabs) */}
        <div className="border-t border-slate-900 bg-slate-950 px-4 md:px-6 py-2 md:py-0">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center md:justify-between gap-3">
            <div className="flex items-center gap-2 w-full md:w-auto">
              <button
                onClick={() => handleTabChange('feed')}
                className={`py-3 px-4 text-xs font-semibold uppercase tracking-wider font-mono border-b-2 transition-all cursor-pointer flex items-center gap-2 ${
                  activeTab === 'feed'
                    ? 'border-blue-500 text-blue-400 font-bold'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <Compass className="w-4 h-4" />
                Главная Лента
              </button>
              <button
                onClick={() => handleTabChange('bank')}
                className={`py-3 px-4 text-xs font-semibold uppercase tracking-wider font-mono border-b-2 transition-all cursor-pointer flex items-center gap-2 ${
                  activeTab === 'bank'
                    ? 'border-emerald-500 text-emerald-400 font-bold'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <Database className="w-4 h-4" />
                Банк статей
                <span className="px-1.5 py-0.5 bg-emerald-900/50 border border-emerald-800 text-[9px] text-emerald-400 rounded-full font-bold">
                  {bankArticles.length}
                </span>
              </button>
            </div>

            {/* Controls group */}
            <div className="flex items-center gap-2 w-full md:w-auto my-2">
              <button
                onClick={handleClearCache}
                title="Очистить сохраненные переводы и форсировать новый перевод всех статей"
                className="flex items-center justify-center gap-1.5 px-3 py-2 bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 rounded-lg text-xs font-semibold font-mono transition-all cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5 text-slate-400" />
                Сброс кэша
              </button>

              <button
                onClick={handleImportAllResources}
                disabled={importingResources}
                className="flex-1 md:flex-initial flex items-center justify-center gap-1.5 px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-lg text-xs font-bold font-mono shadow-md hover:shadow-lg transition-all cursor-pointer disabled:opacity-60"
              >
                <Sparkles className={`w-3.5 h-3.5 text-blue-200 ${importingResources ? 'animate-spin' : ''}`} />
                {importingResources ? 'Импортируем...' : 'Добавить все материалы'}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Grid View */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 md:px-6 py-6 flex flex-col">
        
        {/* Dynamic Live Update Alert Banner */}
        {updateSuccessMsg && (
          <div className="no-print bg-emerald-50 border border-emerald-100 rounded-xl p-3.5 text-emerald-800 flex items-center gap-2.5 mb-6 shadow-sm animate-bounce">
            <CheckCircle className="w-5 h-5 text-emerald-600 flex-shrink-0" />
            <p className="text-xs font-semibold">{updateSuccessMsg}</p>
          </div>
        )}

        <AnimatePresence mode="wait">
          {!selectedArticle ? (
            /* Dashboard layout */
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
              className="flex flex-col flex-1"
            >
              
              {/* Sources Section */}
              {activeTab === 'feed' && (
                <div id="syndicate-sources" className="no-print bg-slate-900 border border-slate-800 rounded-2xl p-4 mb-6 text-slate-200 shadow-sm">
                  <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                    <div>
                      <h3 className="text-xs font-bold font-mono text-white flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                        АКТИВНЫЕ НАУЧНЫЕ ИСТОЧНИКИ
                      </h3>
                      <p className="text-[11px] text-slate-400 font-mono mt-0.5">
                        Пакетный импорт сканирует заголовки в реальном времени с автопереводом и расширением через ИИ
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <a href="https://www.scientificamerican.com/" target="_blank" rel="noopener noreferrer" className="px-2.5 py-1 text-[10px] font-mono font-semibold bg-slate-800 text-blue-300 hover:text-white rounded-lg border border-slate-700/50 transition-colors">
                        Scientific American
                      </a>
                      <a href="https://askabiologist.asu.edu/" target="_blank" rel="noopener noreferrer" className="px-2.5 py-1 text-[10px] font-mono font-semibold bg-slate-800 text-teal-300 hover:text-white rounded-lg border border-slate-700/50 transition-colors">
                        Ask A Biologist
                      </a>
                      <a href="https://futurumcareers.com/" target="_blank" rel="noopener noreferrer" className="px-2.5 py-1 text-[10px] font-mono font-semibold bg-slate-800 text-purple-300 hover:text-white rounded-lg border border-slate-700/50 transition-colors">
                        Futurum Careers
                      </a>
                      <a href="https://www.activewild.com/" target="_blank" rel="noopener noreferrer" className="px-2.5 py-1 text-[10px] font-mono font-semibold bg-slate-800 text-amber-300 hover:text-white rounded-lg border border-slate-700/50 transition-colors">
                        Active Wild
                      </a>
                      <a href="https://kids.nationalgeographic.com/" target="_blank" rel="noopener noreferrer" className="px-2.5 py-1 text-[10px] font-mono font-semibold bg-slate-800 text-rose-300 hover:text-white rounded-lg border border-slate-700/50 transition-colors">
                        NatGeo Kids
                      </a>
                    </div>
                  </div>
                </div>
              )}

              {/* Filter Panel (Hide for Article Bank view or show simplified) */}
              <div className="no-print bg-white border border-slate-100 rounded-2xl shadow-sm p-4 md:p-5 mb-6 flex flex-col gap-4">
                
                {/* Row 1: Search and I/O Trigger */}
                <div className="flex flex-col sm:flex-row items-center gap-3 w-full">
                  <div className="relative w-full sm:flex-1">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                    <input
                      type="text"
                      placeholder={activeTab === 'feed' ? "Поиск по научно-популярным статьям..." : "Поиск в Банке сохраненных переводов..."}
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all text-slate-700"
                    />
                  </div>
                  
                  {activeTab === 'feed' && (
                    <button
                      onClick={() => setShowCustomModal(true)}
                      className="w-full sm:w-auto px-5 py-2.5 bg-slate-900 text-white hover:bg-slate-800 transition-all text-sm font-semibold rounded-xl flex items-center justify-center gap-2 cursor-pointer shadow-sm active:scale-95 flex-shrink-0"
                    >
                      <Sparkles className="w-4 h-4 text-amber-400" />
                      Запросить тему у ИИ
                    </button>
                  )}
                </div>

                {/* Row 2: Editorial Categories (Visible only on General Feed) */}
                {activeTab === 'feed' && (
                  <div className="border-t border-slate-50 pt-3 flex flex-col gap-3">
                    
                    {/* Main parent sections tabs */}
                    <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                      <button
                        onClick={() => handleSelectParentCategory('all')}
                        className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer border ${
                          activeParentCategory === 'all'
                            ? 'bg-slate-900 text-white border-slate-900 font-bold'
                            : 'bg-slate-50 hover:bg-slate-100 text-slate-600 border-slate-200/40'
                        }`}
                      >
                        Все разделы
                      </button>
                      {Object.entries(categoryGroups).map(([key, group]) => {
                        const GroupIcon = group.icon;
                        const isGroupActive = activeParentCategory === key;
                        return (
                          <button
                            key={key}
                            onClick={() => handleSelectParentCategory(key)}
                            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer border ${
                              isGroupActive
                                ? 'bg-blue-600 text-white border-blue-600 font-bold'
                                : 'bg-slate-50 hover:bg-slate-100 text-slate-600 border-slate-200/40'
                            }`}
                          >
                            <GroupIcon className="w-3.5 h-3.5" />
                            {group.label}
                          </button>
                        );
                      })}
                    </div>

                    {/* Independent standalone Subcategories & Dynamic Updates Loader */}
                    {activeParentCategory !== 'all' && (
                      <div className="bg-slate-50/50 border border-slate-100 rounded-xl p-3 flex flex-col md:flex-row md:items-center justify-between gap-3 animate-fade-in">
                        
                        {/* Subcategory selectors */}
                        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                          <button
                            onClick={() => setSelectedSubcategory('all')}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                              selectedSubcategory === 'all'
                                ? 'bg-white text-slate-800 shadow-xs border border-slate-200/60 font-bold'
                                : 'text-slate-500 hover:text-slate-800'
                            }`}
                          >
                            Показать всё в {categoryGroups[activeParentCategory].label}
                          </button>
                          {categoryGroups[activeParentCategory].subcategories.map((sub) => {
                            const isSubActive = selectedSubcategory === sub.id;
                            return (
                              <button
                                key={sub.id}
                                onClick={() => setSelectedSubcategory(sub.id)}
                                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer border ${
                                  isSubActive
                                    ? 'bg-blue-50 text-blue-700 border-blue-200 font-bold'
                                    : 'bg-transparent text-slate-500 border-transparent hover:text-slate-700'
                                }`}
                              >
                                {sub.label}
                              </button>
                            );
                          })}
                        </div>

                        {/* LOAD UPDATES CTA (Highly optimized for each active section) */}
                        <button
                          onClick={handleLoadUpdates}
                          disabled={updatingSection}
                          className="flex items-center justify-center gap-1.5 px-4 py-1.5 bg-blue-50 border border-blue-100 text-blue-700 rounded-lg text-xs font-semibold hover:bg-blue-100 transition-all cursor-pointer disabled:opacity-50 font-mono flex-shrink-0"
                        >
                          <RefreshCw className={`w-3.5 h-3.5 ${updatingSection ? 'animate-spin' : ''}`} />
                          {updatingSection ? 'Загрузка...' : 'Загрузить обновления'}
                        </button>
                      </div>
                    )}
                  </div>
                )}
                
              </div>

              {/* Bank Introduction Label */}
              {activeTab === 'bank' && (
                <div className="no-print bg-gradient-to-br from-emerald-50 to-teal-50/20 border border-emerald-100 rounded-2xl p-5 mb-6 shadow-xs">
                  <h3 className="font-extrabold text-slate-900 text-base flex items-center gap-2">
                    <Database className="w-5 h-5 text-emerald-600" />
                    Ваш персональный банк научных статей
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed mt-1">
                    Сюда переносятся и автоматически дублируются все переведенные вами статьи Popular Science, а также сгенерированные по вашему запросу материалы. Они хранятся на сервере и мгновенно открываются без повторного обращения к ИИ.
                  </p>
                </div>
              )}

              {/* Status Message / Errors */}
              {error && (
                <div className="no-print bg-red-50 border border-red-100 rounded-xl p-4 text-red-700 flex items-start gap-2.5 mb-6">
                  <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5 text-red-500" />
                  <div>
                    <h4 className="font-bold text-sm">Не удалось обновить ленту</h4>
                    <p className="text-xs text-red-600/90 mt-0.5">{error}</p>
                    <button
                      onClick={fetchArticles}
                      className="mt-2 text-xs font-bold text-red-700 flex items-center gap-1 hover:underline cursor-pointer"
                    >
                      <RefreshCw className="w-3 h-3" /> Повторить попытку
                    </button>
                  </div>
                </div>
              )}

              {/* Articles Grid list */}
              {loading ? (
                <div className="flex-1 flex flex-col items-center justify-center py-24 text-center">
                  <div className="w-12 h-12 border-4 border-slate-100 border-t-blue-600 rounded-full animate-spin mb-4"></div>
                  <p className="text-xs text-slate-400 font-mono">Синхронизация ленты PopSci...</p>
                </div>
              ) : filteredArticles.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {filteredArticles.map((art) => (
                    <ArticleCard
                      key={art.id}
                      article={art}
                      onClick={() => handleOpenArticle(art.id)}
                    />
                  ))}
                </div>
              ) : (
                <div className="bg-white border border-slate-100 rounded-2xl text-center p-12 shadow-sm my-8">
                  <BookOpen className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                  <h3 className="font-bold text-slate-700 text-lg">
                    {activeTab === 'feed' ? 'Раздел пока пуст' : 'В банке статей пока пусто'}
                  </h3>
                  <p className="text-slate-400 text-sm max-w-sm mx-auto mt-1">
                    {activeTab === 'feed' 
                      ? 'В выбранном разделе нет опубликованных материалов. Нажмите кнопку "Загрузить обновления" выше, чтобы наполнить раздел с помощью ИИ!'
                      : 'Перейдите в Главную Ленту и откройте любую статью. После перевода она автоматически появится в вашем сейфе!'}
                  </p>
                  
                  {activeTab === 'feed' ? (
                    <div className="mt-5 flex items-center justify-center gap-3">
                      <button
                        onClick={() => {
                          setSearchQuery('');
                          setActiveParentCategory('all');
                          setSelectedSubcategory('all');
                        }}
                        className="px-4 py-2 border border-slate-200 text-xs font-semibold text-slate-600 rounded-xl hover:bg-slate-50 cursor-pointer"
                      >
                        Сбросить фильтры
                      </button>
                      <button
                        onClick={handleLoadUpdates}
                        className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl cursor-pointer flex items-center gap-1.5"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        Наполнить раздел
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setActiveTab('feed')}
                      className="mt-4 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl cursor-pointer inline-flex items-center gap-1"
                    >
                      К главной ленте
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              )}
            </motion.div>
          ) : (
            /* Immersive Article Reading view */
            <motion.div
              key="reader"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.25 }}
              className="flex flex-col flex-1"
            >
              <ArticleView
                article={selectedArticle}
                onBack={() => setSelectedArticle(null)}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Backdrop translation spinner */}
        {loadingArticle && (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl border border-slate-100 shadow-xl max-w-sm w-full p-6 text-center">
              <div className="w-12 h-12 border-4 border-slate-100 border-t-blue-600 rounded-full animate-spin mx-auto mb-4"></div>
              <h4 className="font-bold text-slate-800 text-sm">Синхронизация и перевод...</h4>
              <p className="text-xs text-slate-400 leading-relaxed mt-2">
                ИИ Gemini мгновенно переводит оригинальный материал на русский язык, генерирует подзаголовки, цитаты экспертов и выжимку важных фактов.
              </p>
            </div>
          </div>
        )}

        {/* Modal: Custom Article Request */}
        <AnimatePresence>
          {showCustomModal && (
            <CustomArticleRequest
              onSuccess={handleCustomArticleSuccess}
              onClose={() => setShowCustomModal(false)}
            />
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="no-print bg-white border-t border-slate-100 mt-12 py-6 text-center text-xs text-slate-400 font-mono">
        <div className="max-w-7xl mx-auto px-4">
          <p>© 2026 ПОПУЛЯРНАЯ НАУКА RU. Синдикат переводов. Все права защищены.</p>
          <p className="mt-1 text-slate-300">
            Сделано на базе оригинальных материалов popsci.com с использованием @google/genai модели gemini-3.5-flash.
          </p>
        </div>
      </footer>
    </div>
  );
}
