import type { Glyph } from "./glyph";

export type SnackbarType =
  | "show"
  | "success"
  | "error"
  | "warning"
  | "info"
  | "loading"
  | "action";

export type SnackbarButton = {
  title: string;
  icon?: Glyph;
  onPress: () => void;
};

export type SnackbarOptions = {
  title: string;
  description?: string;
  icon?: Glyph;
  duration?: number | null;
  button?: SnackbarButton;
  haptic?: boolean;
};

export type SnackbarItem = SnackbarOptions & {
  id: string;
  type: SnackbarType;
};

export type SnackbarPromiseOptions<T> = {
  loading: SnackbarOptions;
  success: SnackbarOptions | ((data: T) => SnackbarOptions);
  error: SnackbarOptions | ((error: unknown) => SnackbarOptions);
};
