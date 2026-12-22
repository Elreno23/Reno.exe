export type Language = 'es' | 'en';

export type LocalizedText = {
  es: string;
  en: string;
};

export type Speaker = 'reno' | 'skynet' | 'system';

export type MediaAsset = {
  kind: 'video' | 'image';
  src: string;
  poster: string;
  alt: LocalizedText;
};
