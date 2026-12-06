export type Vessel = "glass" | "small_glass" | "cup" | "mug";

export const VESSEL_OPTIONS: { key: Vessel; label: string }[] = [
  { key: "mug", label: "Mug" },
  { key: "cup", label: "Cup" },
  { key: "glass", label: "Glass" },
  { key: "small_glass", label: "Small glass" },
];

export const VESSEL_KEYS = ["mug", "cup", "glass", "small_glass"] as const satisfies readonly Vessel[];

export function isVessel(value: unknown): value is Vessel {
  return typeof value === "string" && (VESSEL_KEYS as readonly string[]).includes(value);
}

export type Texture = "solid" | "crema" | "foam" | "ice" | "powder" | "drizzle" | "cream" | "syrup";

export type BaseIngredientType =
  | "espresso"
  | "brewed_coffee"
  | "cold_brew"
  | "water"
  | "milk"
  | "ice"
  | "milk_foam";

export type ComponentType = BaseIngredientType | "syrup" | "topping";

export type BaseIngredientDef = {
  type: BaseIngredientType;
  label: string;
  color: string;
  texture: Texture;
  /** Lower rank sits lower in the cup (denser). */
  rank: number;
};

export const BASE_INGREDIENTS: Record<BaseIngredientType, BaseIngredientDef> = {
  espresso: { type: "espresso", label: "Espresso", color: "#3b2314", texture: "crema", rank: 20 },
  cold_brew: { type: "cold_brew", label: "Cold brew concentrate", color: "#2b1810", texture: "solid", rank: 22 },
  brewed_coffee: { type: "brewed_coffee", label: "Brewed coffee", color: "#4a2a17", texture: "solid", rank: 24 },
  water: { type: "water", label: "Water", color: "#d4ecf5", texture: "solid", rank: 30 },
  milk: { type: "milk", label: "Milk", color: "#ead8bf", texture: "solid", rank: 40 },
  ice: { type: "ice", label: "Ice", color: "#e3f3fa", texture: "ice", rank: 45 },
  milk_foam: { type: "milk_foam", label: "Milk foam", color: "#fbf7f0", texture: "foam", rank: 60 },
};

export const BASE_INGREDIENT_TYPES = Object.keys(BASE_INGREDIENTS) as BaseIngredientType[];

export type ToppingDef = {
  key: string;
  label: string;
  color: string;
  texture: Texture;
  rank: number;
  defaultGrams: number;
};

export const TOPPINGS: ToppingDef[] = [
  { key: "cold_foam", label: "Cold foam", color: "#f7efe2", texture: "foam", rank: 65, defaultGrams: 30 },
  { key: "whipped_cream", label: "Whipped cream", color: "#fffdf8", texture: "cream", rank: 70, defaultGrams: 20 },
  { key: "cocoa_powder", label: "Cocoa powder", color: "#5b3a29", texture: "powder", rank: 80, defaultGrams: 2 },
  { key: "cinnamon", label: "Cinnamon", color: "#a0522d", texture: "powder", rank: 80, defaultGrams: 1 },
  { key: "nutmeg", label: "Nutmeg", color: "#8b5a2b", texture: "powder", rank: 80, defaultGrams: 1 },
  { key: "chocolate_shavings", label: "Chocolate shavings", color: "#3d2117", texture: "powder", rank: 82, defaultGrams: 4 },
  { key: "caramel_drizzle", label: "Caramel drizzle", color: "#c8812a", texture: "drizzle", rank: 85, defaultGrams: 8 },
];

export const CUSTOM_TOPPING: Omit<ToppingDef, "label"> = {
  key: "custom",
  color: "#b9a48c",
  texture: "powder",
  rank: 80,
  defaultGrams: 5,
};

export function getTopping(key: string | undefined): ToppingDef | undefined {
  return TOPPINGS.find((t) => t.key === key);
}

export type BaseDrinkDef = {
  key: string;
  label: string;
  description: string;
  vessel: Vessel;
  ingredients: { type: BaseIngredientType; grams: number }[];
};

export const BASE_DRINKS: BaseDrinkDef[] = [
  {
    key: "latte",
    label: "Latte",
    description: "Espresso with lots of steamed milk and a thin foam cap.",
    vessel: "mug",
    ingredients: [
      { type: "espresso", grams: 36 },
      { type: "milk", grams: 220 },
      { type: "milk_foam", grams: 20 },
    ],
  },
  {
    key: "cappuccino",
    label: "Cappuccino",
    description: "Equal parts espresso, steamed milk and airy foam.",
    vessel: "cup",
    ingredients: [
      { type: "espresso", grams: 36 },
      { type: "milk", grams: 90 },
      { type: "milk_foam", grams: 60 },
    ],
  },
  {
    key: "cortado",
    label: "Cortado",
    description: "Espresso cut with an equal amount of warm milk.",
    vessel: "small_glass",
    ingredients: [
      { type: "espresso", grams: 36 },
      { type: "milk", grams: 40 },
    ],
  },
  {
    key: "flat_white",
    label: "Flat white",
    description: "Double shot with silky microfoamed milk.",
    vessel: "cup",
    ingredients: [
      { type: "espresso", grams: 36 },
      { type: "milk", grams: 130 },
      { type: "milk_foam", grams: 10 },
    ],
  },
  {
    key: "macchiato",
    label: "Macchiato",
    description: "Espresso marked with a dollop of foam.",
    vessel: "small_glass",
    ingredients: [
      { type: "espresso", grams: 36 },
      { type: "milk_foam", grams: 15 },
    ],
  },
  {
    key: "americano",
    label: "Americano",
    description: "Espresso lengthened with hot water.",
    vessel: "mug",
    ingredients: [
      { type: "espresso", grams: 36 },
      { type: "water", grams: 200 },
    ],
  },
  {
    key: "cold_brew",
    label: "Cold brew",
    description: "Slow-steeped concentrate over ice, diluted with water.",
    vessel: "glass",
    ingredients: [
      { type: "cold_brew", grams: 150 },
      { type: "water", grams: 100 },
      { type: "ice", grams: 80 },
    ],
  },
  {
    key: "iced_latte",
    label: "Iced latte",
    description: "Espresso and cold milk poured over ice.",
    vessel: "glass",
    ingredients: [
      { type: "espresso", grams: 36 },
      { type: "milk", grams: 180 },
      { type: "ice", grams: 100 },
    ],
  },
  {
    key: "pour_over",
    label: "Pour over",
    description: "Hand-poured filter coffee (15 g coffee to 250 g water).",
    vessel: "mug",
    ingredients: [{ type: "brewed_coffee", grams: 250 }],
  },
];

export const BASE_DRINK_KEYS = BASE_DRINKS.map((d) => d.key) as [string, ...string[]];

export function getBaseDrink(key: string): BaseDrinkDef {
  return BASE_DRINKS.find((d) => d.key === key) ?? BASE_DRINKS[0];
}

export const SYRUP_COLORS = ["#b5651d", "#9c3d2e", "#c98b2b", "#7a4b8c", "#a8552a", "#d1a054", "#6f8b3a", "#c2506a"];

export const HEX_COLOR = /^#[0-9a-f]{6}$/i;

export function syrupColor(seed: string): string {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return SYRUP_COLORS[h % SYRUP_COLORS.length];
}

export const SYRUP_RANK = 10;

export type DrinkComponent = {
  id: string;
  type: ComponentType;
  label: string;
  grams: number;
  syrupId?: string;
  toppingKey?: string;
  color?: string;
};

export type Layer = {
  id: string;
  label: string;
  grams: number;
  color: string;
  texture: Texture;
  rank: number;
};

/** Converts drink components into physically ordered layers (bottom first). */
export function toLayers(components: DrinkComponent[]): Layer[] {
  const layers = components
    .filter((c) => c.grams > 0)
    .map((c, index): Layer & { index: number } => {
      if (c.type === "syrup") {
        return {
          id: c.id,
          label: c.label,
          grams: c.grams,
          color: c.color && HEX_COLOR.test(c.color) ? c.color : syrupColor(c.syrupId ?? c.label),
          texture: "syrup",
          rank: SYRUP_RANK,
          index,
        };
      }
      if (c.type === "topping") {
        const def = getTopping(c.toppingKey) ?? { ...CUSTOM_TOPPING, label: c.label };
        return { id: c.id, label: c.label, grams: c.grams, color: def.color, texture: def.texture, rank: def.rank, index };
      }
      const def = BASE_INGREDIENTS[c.type];
      return { id: c.id, label: c.label, grams: c.grams, color: def.color, texture: def.texture, rank: def.rank, index };
    });
  layers.sort((a, b) => a.rank - b.rank || a.index - b.index);
  return layers.map((layer) => ({
    id: layer.id,
    label: layer.label,
    grams: layer.grams,
    color: layer.color,
    texture: layer.texture,
    rank: layer.rank,
  }));
}

export function totalGrams(components: { grams: number }[]): number {
  return Math.round(components.reduce((sum, c) => sum + (Number.isFinite(c.grams) ? c.grams : 0), 0) * 10) / 10;
}

export function formatGrams(g: number): string {
  return `${Number.isInteger(g) ? g : g.toFixed(1)} g`;
}
