/* Client mirror of the server's PricingService, for a live estimate while designing.
   The server recalculates every price at checkout and quote time. */
export const DEFAULT_CONFIG = {
  shape: "round",
  size: "6in",
  layers: 2,
  flavor: "vanilla-bean",
  filling: "buttercream",
  frosting: "swiss-meringue",
  palette: "vanilla-cream",
  decoration: "minimal",
  toppings: [],
  occasion: "Birthday",
  message: "",
  instructions: "",
};

const find = (list, id) => list?.find((x) => String(x.id) === String(id));

export function estimate(config, o) {
  if (!o) return { total: 0, breakdown: [] };
  const size = find(o.sizes, config.size);
  const shape = find(o.shapes, config.shape);
  const layers = find(o.layers, config.layers);
  const flavor = find(o.flavors, config.flavor);
  const filling = find(o.fillings, config.filling);
  const frosting = find(o.frostings, config.frosting);
  const decoration = find(o.decorations, config.decoration);
  if (!size || !shape || !layers || !flavor || !filling || !frosting || !decoration) return { total: 0, breakdown: [] };
  const f = Number(size.factor);
  const lines = [{ label: `${size.label} base`, amount: size.price }];
  const add = (label, amount) => amount > 0 && lines.push({ label, amount: Math.round(amount * 100) / 100 });
  add(`${shape.label} shape`, shape.price);
  add(layers.label, size.price * layers.multiplier);
  add(flavor.label, flavor.price * Math.max(f, 1));
  add(`${filling.label} filling`, filling.price * Math.max(f, 1));
  add(frosting.label, frosting.factor_scaled ? frosting.price * f : frosting.price);
  add(decoration.label, decoration.price * f);
  [...new Set(config.toppings || [])].forEach((id) => {
    const t = find(o.toppings, id);
    if (t) add(t.label, t.price);
  });
  return { total: Math.round(lines.reduce((n, l) => n + l.amount, 0) * 100) / 100, breakdown: lines };
}

export function describe(config, o) {
  const label = (list, id) => find(list, id)?.label;
  return {
    shape: label(o?.shapes, config.shape),
    size: label(o?.sizes, config.size),
    servings: find(o?.sizes, config.size)?.servings,
    layers: label(o?.layers, config.layers),
    flavor: label(o?.flavors, config.flavor),
    filling: label(o?.fillings, config.filling),
    frosting: label(o?.frostings, config.frosting),
    palette: label(o?.palettes, config.palette),
    paletteColors: find(o?.palettes, config.palette)?.colors,
    decoration: label(o?.decorations, config.decoration),
    toppings: (config.toppings || []).map((id) => label(o?.toppings, id)).filter(Boolean),
  };
}

/** Only the keys the API needs (no labels or UI state). */
export function apiConfig(config) {
  const { shape, size, layers, flavor, filling, frosting, palette, decoration, toppings, occasion, message, instructions } = config;
  return { shape, size, layers: Number(layers), flavor, filling, frosting, palette, decoration, toppings, occasion, message: message?.trim() || null, instructions: instructions?.trim() || null };
}
