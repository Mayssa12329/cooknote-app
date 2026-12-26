// PROVISOIRE : sera remplacé par le thème clair / sombre (B1, B2).
export const theme = {
  colors: {
    background: '#FFFFFF',
    surface: '#F5F5F5',
    text: '#1F1F1F',
    textMuted: '#6B6B6B',
    primary: '#E8590C',
    star: '#F5A623',
    border: '#E0E0E0',
  },
  spacing: { xs: 4, sm: 8, md: 12, lg: 16, xl: 24 },
  radius: { sm: 8, md: 12, pill: 999 },
};

export type Theme = typeof theme;
