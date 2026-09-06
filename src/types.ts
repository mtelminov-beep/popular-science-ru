export type ArticleCategory = 
  | 'science' 
  | 'archaeology' 
  | 'biology' 
  | 'dinosaurs' 
  | 'physics' 
  | 'space'
  | 'science_fiction'
  | 'ask_us_anything'
  | 'weird_facts'
  | 'life_science'
  | 'earth_science'
  | 'technology' 
  | 'ai_robotics' 
  | 'aviation_spaceflight'
  | 'clean_energy' 
  | 'engineering'
  | 'diy' 
  | 'electronics' 
  | 'diy_workshop'
  | 'gear' 
  | 'outdoor_survival' 
  | 'consumer_tech';

export interface Article {
  id: string;
  title: string;
  category: ArticleCategory;
  date: string;
  summary: string;
  readingTime: string;
  imageUrl: string;
  imageCaption: string;
  isCustom?: boolean;
  source?: 'popsci' | 'howstuffworks' | 'sciam' | 'askabiologist' | 'futurum' | 'activewild' | 'natgeokids';
  /** Canonical page that was fetched and translated. */
  originalUrl?: string;
  originalTitle?: string;
  originalLanguage?: 'en';
  images?: string[];
  imageCaptions?: string[];
}

export interface FullArticle extends Article {
  content: string;
  whyItMatters: string;
  expertQuote: {
    author: string;
    text: string;
  };
  facts: string[];
}
