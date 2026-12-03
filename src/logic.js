
export const money = value =>
  new Intl.NumberFormat('es-CL', {
    style: 'currency',
    currency: 'CLP',
    maximumFractionDigits: 0
  }).format(value);

export const cartTotal = (cart, products) =>
  cart.reduce((sum, item) =>
    sum + (products.find(p => p.code === item.code)?.residentialPrice || 0) * item.qty, 0);

export const cartCount = cart =>
  cart.reduce((sum, item) => sum + item.qty, 0);

export function addItem(cart, code, stock) {
  if (stock <= 0) return cart;
  const found = cart.find(i => i.code === code);
  if (found) {
    return cart.map(i =>
      i.code === code
        ? { ...i, qty: Math.min(stock, i.qty + 1) }
        : i
    );
  }
  return [...cart, { code, qty: 1 }];
}

export const removeItem = (cart, code) =>
  cart.filter(i => i.code !== code);

export const setQty = (cart, code, qty, stock) =>
  cart.map(i =>
    i.code === code
      ? { ...i, qty: Math.max(1, Math.min(stock, Number(qty) || 1)) }
      : i
  );

export const filterProducts = (products, query, category) =>
  products.filter(p =>
    (!category || p.category === category) &&
    `${p.name} ${p.code}`.toLowerCase().includes(query.toLowerCase())
  );

export const validEmail = email =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

export const validPhone = phone =>
  /^\+?[0-9 ]{8,15}$/.test(phone);

export const validOrder = (name, email, address, cart) =>
  Boolean(name.trim() && validEmail(email) && address.trim() && cart.length);
