export const sections = ['catalog', 'wizard', 'studio', 'portfolio', 'magazine', 'about', 'contact', 'admin'] as const;
export type Section = typeof sections[number] | 'home';
