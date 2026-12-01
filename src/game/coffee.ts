const COFFEE_COUNT_KEY = "shudarga-coffee-count";

export function getCoffeeCount(): number {
  if (typeof window === "undefined") return 0;

  try {
    const savedCount = Number(window.localStorage.getItem(COFFEE_COUNT_KEY));
    return Number.isSafeInteger(savedCount) && savedCount > 0 ? savedCount : 0;
  } catch {
    return 0;
  }
}

export function addCoffee(amount = 1): number {
  if (typeof window === "undefined" || !Number.isSafeInteger(amount) || amount <= 0) {
    return getCoffeeCount();
  }

  const nextCount = getCoffeeCount() + amount;
  try {
    window.localStorage.setItem(COFFEE_COUNT_KEY, String(nextCount));
    return nextCount;
  } catch {
    return getCoffeeCount();
  }
}
