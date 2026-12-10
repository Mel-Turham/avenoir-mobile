import type { Glyph } from "@/shared/types/glyph";

export const categoryIcons = {
  tag: { label: "Étiquette", glyph: { ios: "tag.fill", android: "sell" } },
  people: {
    label: "Réunion",
    glyph: { ios: "person.2.fill", android: "groups" },
  },
  focus: {
    label: "Concentration",
    glyph: { ios: "scope", android: "center_focus_strong" },
  },
  briefcase: {
    label: "Client",
    glyph: { ios: "briefcase.fill", android: "work" },
  },
  heart: {
    label: "Personnel",
    glyph: { ios: "heart.fill", android: "favorite" },
  },
  sport: {
    label: "Sport",
    glyph: { ios: "figure.run", android: "directions_run" },
  },
  leave: {
    label: "Congé",
    glyph: { ios: "sun.max.fill", android: "beach_access" },
  },
  phone: { label: "Appel", glyph: { ios: "phone.fill", android: "call" } },
  book: {
    label: "Formation",
    glyph: { ios: "book.fill", android: "menu_book" },
  },
  code: {
    label: "Développement",
    glyph: { ios: "chevron.left.forwardslash.chevron.right", android: "code" },
  },
  paint: {
    label: "Design",
    glyph: { ios: "paintbrush.fill", android: "brush" },
  },
  plane: { label: "Voyage", glyph: { ios: "airplane", android: "flight" } },
  star: { label: "Important", glyph: { ios: "star.fill", android: "star" } },
  cart: {
    label: "Courses",
    glyph: { ios: "cart.fill", android: "shopping_cart" },
  },
  health: {
    label: "Santé",
    glyph: { ios: "cross.case.fill", android: "medical_services" },
  },
  home: { label: "Maison", glyph: { ios: "house.fill", android: "home" } },
} satisfies Record<string, { label: string; glyph: Glyph }>;

export type CategoryIcon = keyof typeof categoryIcons;

export const categoryIconOrder = Object.keys(categoryIcons) as CategoryIcon[];
