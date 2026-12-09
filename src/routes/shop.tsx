import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Coffee } from "lucide-react";
import coffeeSprite from "@/assets/itens/sprite-cafe.webp";
import { CHARACTERS, saveSelectedCharacter } from "@/game/characters";
import { getCoffeeCount, isCharacterUnlocked, purchaseCharacter } from "@/game/coffee";

export const Route = createFileRoute("/shop")({ component: Shop });

const prices: Record<string, number> = { kairo: 5, mister: 8, ayame: 10 };

function Shop() {
  const navigate = useNavigate();
  const [coffee, setCoffee] = useState(getCoffeeCount);
  const [unlocked, setUnlocked] = useState(() => CHARACTERS.filter((character) => isCharacterUnlocked(character.id)).map((character) => character.id));
  const [notice, setNotice] = useState("");
  const offers = CHARACTERS.filter((character) => prices[character.id] !== undefined);

  const buy = (id: string, name: string) => {
    const price = prices[id]!;
    if (purchaseCharacter(id, price)) {
      setCoffee(getCoffeeCount());
      setUnlocked(CHARACTERS.filter((character) => isCharacterUnlocked(character.id)).map((character) => character.id));
      setNotice(`${name} foi desbloqueado!`);
    } else if (coffee < price) {
      setNotice("Café insuficiente. Complete a dungeon para juntar mais.");
    }
  };

  return (
    <main className="shop-page">
      <header className="shop-header">
        <button className="shop-back" onClick={() => navigate({ to: "/" })}><ArrowLeft size={18} /> Voltar ao menu</button>
        <div><p className="menu-eyebrow">MERCADO DA MASMORRA</p><h1>Loja de personagens</h1><p>Leve novos heróis para a próxima expedição.</p></div>
        <div className="shop-wallet"><img src={coffeeSprite} alt="" /><span>{coffee}</span><small>CAFÉS</small></div>
      </header>
      <section className="shop-grid" aria-label="Personagens disponíveis para compra">
        {offers.map((character) => {
          const owned = unlocked.includes(character.id);
          const price = prices[character.id]!;
          return <article className="shop-character-card" key={character.id}>
            <div className="shop-character-art"><img src={character.portrait} alt={character.name} /></div>
            <p className="menu-eyebrow">{character.title}</p><h2>{character.name}</h2>
            <p className="shop-weapons">Armas: {character.primaryWeapon} · {character.specialWeapon}</p>
            <div className="shop-price"><img src={coffeeSprite} alt="" /><span>{price}</span><small>CAFÉS</small></div>
            <button className="shop-buy" disabled={owned || coffee < price} onClick={() => buy(character.id, character.name)}>
              {owned ? "DESBLOQUEADO" : coffee < price ? "CAFÉ INSUFICIENTE" : <><Coffee size={17} /> COMPRAR</>}
            </button>
          </article>;
        })}
      </section>
      <p className="shop-hint">Os cafés são conquistados ao completar fases da dungeon.</p>
      {notice && <p role="status" className="shop-notice">{notice}</p>}
    </main>
  );
}
