const COFFEE_COUNT_KEY = "shudarga-coffee-count";
const UNLOCKED_CHARACTERS_KEY = "lanternbound:unlocked-characters";

function getUnlockedCharacters(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const value: unknown = JSON.parse(window.localStorage.getItem(UNLOCKED_CHARACTERS_KEY) ?? "[]");
    return Array.isArray(value) ? value.filter((id): id is string => typeof id === "string") : [];
  } catch {
    return [];
  }
}

export function isCharacterUnlocked(id: string): boolean {
  return getUnlockedCharacters().includes(id);
}

export function purchaseCharacter(id: string, price: number): boolean {
  if (typeof window === "undefined" || !Number.isSafeInteger(price) || price <= 0 || isCharacterUnlocked(id) || getCoffeeCount() < price) return false;
  try {
    window.localStorage.setItem(COFFEE_COUNT_KEY, String(getCoffeeCount() - price));
    window.localStorage.setItem(UNLOCKED_CHARACTERS_KEY, JSON.stringify([...getUnlockedCharacters(), id]));
    return true;
  } catch {
    return false;
  }
}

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
