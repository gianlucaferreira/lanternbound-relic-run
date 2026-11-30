# Guia de funcionalidades — Projeto Shudarga: A Busca por Café

Este documento descreve o conteúdo e as regras que estão implementados no jogo atualmente. A interface e os textos do jogo estão em português.

## Visão geral

`Projeto Shudarga: A busca por café` é um roguelike de ação em perspectiva isométrica (2.5D), executado no navegador. O jogador escolhe um personagem, enfrenta inimigos, coleta melhorias e tenta sobreviver. Há dois modos jogáveis: Dungeon e Sobrevivência. A Loja e o modo Jester aparecem no menu, mas estão desativados/em breve.

## Modos de jogo

### Dungeon

- Uma tentativa começa na sala inicial de um mapa gerado aleatoriamente com nove salas conectadas.
- Explore as salas e elimine os inimigos para liberá-las. As portas conectam os cômodos; o guardião ocupa a sala mais distante da entrada.
- Salas comuns podem conceder coração, melhoria de arma, botas ou uma arma à distância. Uma arma secundária é garantida após a segunda sala visitada.
- Derrote o guardião para receber a relíquia Café. Nas fases intermediárias, o item encontrado é uma chave/escada que inicia a próxima fase.
- São oito fases. O Bispo é o guardião das fases 1 a 7; Luke aparece na fase 8. Os guardiões ficam mais resistentes e rápidos a cada fase.
- A vitória ocorre ao coletar o Café da fase final. Ao morrer, a tentativa termina; é possível reiniciar ou voltar ao menu.

### Sobrevivência

- Enfrente ondas sem fim em uma única arena. A primeira onda começa assim que a partida inicia.
- Cada onda traz um grupo de inimigos; a quantidade cresce até o limite de 18. Slimes se aproximam, morcegos atacam à distância e, depois da onda 20, Orks também aparecem.
- A cada décima onda surge um chefe. A vida dos inimigos aumenta em intervalos de dez ondas; os chefes também ganham vida e velocidade conforme a progressão.
- Ao concluir uma onda, aparecem poções e melhorias. Há uma pausa de dez segundos para coletar itens antes da próxima onda; use **T** ou o botão “Pular espera” para avançar imediatamente.
- O objetivo é sobreviver o máximo possível. A derrota informa até qual onda o jogador chegou.

## Personagens

Os personagens jogáveis disponíveis têm os mesmos atributos base: **6 pontos de vida**, **1 de dano** e **velocidade 3,2**. As diferenças estão nas armas e efeitos próprios. A seleção é salva no navegador.

| Personagem | Perfil | Arma principal | Arma especial |
| --- | --- | --- | --- |
| **Jeff Jones** | Explorador | Espada, corpo a corpo | Besta, à distância |
| **Kaya Bryon** | Inventora | Pistola, à distância | Foice, corpo a corpo |
| **Josias Escariotes** | Lutador | Soco, corpo a corpo | Martelo, corpo a corpo |
| **Zhao Ying Yue** | Repórter | Livro, à distância | Faca, corpo a corpo |
| **Eclides** | Especialista | Pistola, à distância | Bomba, explosiva |

Kairo Henrique Armando Filho (Programador), Mister M (Ilusionista) e Ayame Kurenai (Artista) também aparecem na galeria, mas estão marcados como **em breve** e não podem ser selecionados.

### Características de combate

- **Jeff:** alterna entre ataques de espada e disparos de besta.
- **Kaya:** usa pistola à distância e foice no corpo a corpo.
- **Josias:** o soco causa dano adicional e varre a área à frente; o martelo tem alcance corpo a corpo maior que o soco.
- **Zhao:** o livro dispara um projétil giratório que causa dano dobrado. A faca é corpo a corpo; equipá-la aumenta a velocidade, e o dano corpo a corpo acompanha essa velocidade.
- **Eclides:** a pistola é sua arma inicial. A maleta desbloqueia bombas que explodem no impacto ou ao fim do percurso, atingindo inimigos próximos e causando dano em área. As bombas têm tempo de recarga maior.

No modo Dungeon, as armas especiais de Jeff, Kaya, Josias e Eclides começam bloqueadas e são liberadas por um item de arma/maleta. Zhao começa com as duas armas. Na Sobrevivência, cada personagem começa com o conjunto disponível.

## Armas e itens

As armas são próprias de cada personagem. **Q** alterna entre principal e especial quando a arma especial foi desbloqueada. Itens de espada/besta no chão representam a melhoria ou desbloqueio correspondente ao personagem (por exemplo, foice/pistola para Kaya, faca/livro para Zhao e maleta para Eclides).

| Item | Efeito |
| --- | --- |
| **Coração** | Aumenta a vida máxima em 1 e restaura a vida até o novo máximo. |
| **Poção** | Recupera 1 ponto de vida, sem ultrapassar o máximo. Se estiver com a vida cheia, fica no chão. |
| **Melhoria de arma** (ícone de espada/besta e equivalentes) | Desbloqueia a arma secundária quando aplicável; caso contrário, aumenta o dano em 1. |
| **Maleta de bombas** | Desbloqueia a arma especial de Eclides no modo Dungeon. |
| **Botas** | Aumentam a velocidade em 0,6. |
| **Guizo** | Item raro que acrescenta 0,8 segundo à janela de invulnerabilidade após receber dano. |
| **Runa do Alcance** | Item raro que aumenta o alcance das armas corpo a corpo em 0,45. O bônus pode acumular e tem limite para a maioria dos ataques corpo a corpo. |
| **Chave/escada** | Após derrotar o guardião das fases 1 a 7, inicia a fase seguinte da Dungeon. |
| **Café (relíquia)** | Objetivo final da Dungeon; coletá-lo conclui a partida com vitória. |

Poções também podem cair de inimigos derrotados. Guizos e runas são achados raros; as runas também podem aparecer ao limpar uma sala/onda.

## Inimigos e guardiões

- **Guarda-Melee:** inimigo comum que persegue o jogador e causa dano por contato.
- **Guarda-Ranged:** ataca à distância com projéteis.
- **Robo:** inimigo pesado que aparece na Sobrevivência após a onda 20; ataca com saltos.
- **O Bispo:** guardião de fases intermediárias da Dungeon, com ataques que podem atordoar o jogador.
- **Luke:** guardião da fase final da Dungeon e chefe das ondas múltiplas de dez.

## Controles e interface

| Ação | Controle |
| --- | --- |
| Mover | **WASD** ou **setas** |
| Atacar | **Espaço** ou clique/toque na área do jogo |
| Trocar de arma | **Q** |
| Pausar/retomar | **Esc**; use Continuar na tela de pausa |
| Pular intervalo entre ondas | **T** ou botão “Pular espera” |
| Tela cheia | Botão de tela cheia na interface |

Em celulares, use o joystick virtual para mover e os botões de ação para atacar e trocar de arma. A interface mostra vida, arma equipada, nível, itens coletados e, conforme o modo, onda/inimigos restantes ou fase atual. O menu de pausa permite continuar, reiniciar ou voltar ao menu.

## Progressão

Derrotar inimigos concede experiência ao personagem selecionado. A cada dez pontos de experiência, ele sobe um nível; nível e experiência ficam salvos no armazenamento local do navegador. Essa progressão não altera os atributos de combate base no código atual.

## Recursos anunciados no menu, ainda indisponíveis

- **Loja:** aparece como “em breve” e está desativada.
- **Jester:** o botão temático no menu está desativado.
- **Créditos e idioma:** opções visíveis, mas desativadas.
- **Árvore de skills:** não há sistema de habilidades equipáveis ou árvore de talentos implementado. Os efeitos especiais descritos neste guia são habilidades próprias de armas/personagens ou melhorias passivas obtidas durante a partida.
