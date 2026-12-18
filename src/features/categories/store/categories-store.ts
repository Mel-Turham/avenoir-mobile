import { useSyncExternalStore } from "react";

import { mockCategories } from "../helpers/mock-data";
import type { Category, CategoryInput } from "../types";

let categories: Category[] = mockCategories;
const listeners = new Set<() => void>();

const fallback: Category = {
  id: "none",
  name: "Sans catégorie",
  color: "gray",
  icon: "tag",
};

function emit(next: Category[]) {
  categories = next;
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getCategories() {
  return categories;
}

export function categoryOf(id: string) {
  return categories.find((category) => category.id === id) ?? fallback;
}

export function newCategoryId() {
  return `cat-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

export function isNameTaken(name: string, exceptId?: string) {
  const clean = name.trim().toLowerCase();
  return categories.some(
    (category) =>
      category.id !== exceptId && category.name.toLowerCase() === clean,
  );
}

export function copyName(category: Category, max: number) {
  for (let n = 1; ; n++) {
    const suffix = n === 1 ? " (copie)" : ` (copie ${n})`;
    const name = `${category.name.slice(0, max - suffix.length)}${suffix}`;
    if (!isNameTaken(name)) return name;
  }
}

export function saveCategory(category: Category) {
  const exists = categories.some((item) => item.id === category.id);
  emit(
    exists
      ? categories.map((item) => (item.id === category.id ? category : item))
      : [...categories, category],
  );
  return category;
}

export function createCategory(input: CategoryInput) {
  return saveCategory({ ...input, id: newCategoryId() });
}

export function removeCategory(id: string) {
  const rest = categories.filter((category) => category.id !== id);
  emit(rest);
  return rest[0]?.id ?? null;
}

export function useCategories() {
  return useSyncExternalStore(subscribe, getCategories, getCategories);
}
