import * as Haptics from "expo-haptics";
import { useEffect, useSyncExternalStore } from "react";

import type {
  SnackbarItem,
  SnackbarOptions,
  SnackbarPromiseOptions,
  SnackbarType,
} from "@/shared/types/snackbar";

const defaultDuration: Record<SnackbarType, number | null> = {
  show: 3000,
  success: 3000,
  info: 3000,
  warning: 4000,
  error: 4000,
  action: 5000,
  loading: null,
};

const haptics: Record<SnackbarType, (() => Promise<void>) | null> = {
  success: () =>
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success),
  error: () =>
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error),
  warning: () =>
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning),
  info: () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light),
  show: () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light),
  action: () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light),
  loading: null,
};

const maxItems = 5;
const emptyItems: SnackbarItem[] = [];
let items: SnackbarItem[] = emptyItems;
let bottomInset = 0;
let counter = 0;
const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) {
    listener();
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function push(type: SnackbarType, options: SnackbarOptions, id?: string) {
  counter += 1;
  const item: SnackbarItem = {
    duration: defaultDuration[type],
    ...options,
    type,
    id: id ?? `snackbar-${counter}`,
  };
  items = items.some((entry) => entry.id === item.id)
    ? items.map((entry) => (entry.id === item.id ? item : entry))
    : [item, ...items].slice(0, maxItems);
  if (options.haptic !== false) {
    haptics[type]?.();
  }
  emit();
  return item.id;
}

function resolve<T>(
  option: SnackbarOptions | ((value: T) => SnackbarOptions),
  value: T,
) {
  return typeof option === "function" ? option(value) : option;
}

export const snackbar = {
  show: (options: SnackbarOptions) => push("show", options),
  success: (options: SnackbarOptions) => push("success", options),
  error: (options: SnackbarOptions) => push("error", options),
  warning: (options: SnackbarOptions) => push("warning", options),
  info: (options: SnackbarOptions) => push("info", options),
  loading: (options: SnackbarOptions) => push("loading", options),
  action: (options: SnackbarOptions) => push("action", options),
  async promise<T>(
    work: Promise<T> | (() => Promise<T>),
    options: SnackbarPromiseOptions<T>,
  ) {
    const id = push("loading", options.loading);
    try {
      const data = await (typeof work === "function" ? work() : work);
      push("success", resolve(options.success, data), id);
      return data;
    } catch (error) {
      push("error", resolve(options.error, error), id);
      throw error;
    }
  },
  dismiss(id?: string) {
    const target = id ?? items[0]?.id;
    if (!target || !items.some((entry) => entry.id === target)) {
      return;
    }
    items = items.filter((entry) => entry.id !== target);
    emit();
  },
  clear() {
    items = emptyItems;
    emit();
  },
};

export function useSnackbarItems() {
  return useSyncExternalStore(subscribe, () => items);
}

export function useSnackbarBottomInset() {
  return useSyncExternalStore(subscribe, () => bottomInset);
}

export function useSnackbarInset(value: number) {
  useEffect(() => {
    bottomInset = value;
    emit();
    return () => {
      bottomInset = 0;
      emit();
    };
  }, [value]);
}
