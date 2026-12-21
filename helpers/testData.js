export const DESCRIPTION = 'Описание объявления для автотеста лабораторной работы';

// Уникальное название, чтобы поиск находил именно это объявление.
export function uniqueTitle(prefix) {
  return `${prefix} ${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}