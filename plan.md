# Projekt: Počítání pro Rozárku! – MVP

Vytvoř funkční matematickou survival hru pro děti ve věku 6–7 let.

## 1. Technologie a omezení

Použij následující stack:

- TypeScript
- Vite
- React
- Tailwind CSS
- Framer Motion

Požadavky:

- Bez backendu a databáze.
- Bez přihlašování.
- Nejlepší dosažený level ukládej do `localStorage`.
- Hra je určena primárně pro desktop.
- Všechny herní mechaniky musí fungovat lokálně v prohlížeči.
- Kód piš modulárně, přehledně a bez zbytečné abstrakce.
- Nepřidávej knihovny, pokud jejich funkčnost lze rozumně vyřešit pomocí stávajícího stacku.
- Nepoužívej Next.js.
- Tailwind používej pro běžný layout, rozměry, spacing, barvy, typografii a responzivitu. Vlastní CSS používej jen pro specifické efekty, které Tailwind nepokrývá.
- Framer Motion používej pro smysluplné animace a přechody, nikoliv pro každou drobnou interakci.

## 2. Nejdříve analyzuj projekt

Před zahájením implementace:

1. Prozkoumej aktuální strukturu projektu.
2. Zjisti, zda už existuje Vite, React, TypeScript a Tailwind.
3. Prozkoumej současné komponenty, styly a konfiguraci.
4. Zachovej existující funkční části projektu.
5. Nepřepisuj bezdůvodně existující konfiguraci ani nemaž soubory.
6. Pokud projekt není inicializovaný, vytvoř potřebnou základní strukturu.

Nejdříve stručně popiš navrženou strukturu a postup implementace. Potom aplikaci skutečně implementuj, neukončuj práci pouze návrhem.

# 3. Herní koncept

Počítání pro Rozárku! je nekonečná matematická survival hra.

Cílem hráče je vydržet co nejdéle a dosáhnout co nejvyššího levelu.

Hra nemá mapu ani příběhovou kampaň. Hráč postupuje postupně přes jednotlivé levely.

Každý level obsahuje právě jeden matematický úkol.

Princip hry:

1. Zobrazí se matematický úkol.
2. Hráč ho vyřeší.
3. Správná odpověď přinese mince.
4. Chybná odpověď odebere jedno srdce.
5. Hráč postoupí na další level.
6. Každých 10 levelů se otevře obchod.
7. Obtížnost matematických úkolů postupně roste.
8. Při ztrátě všech životů hra končí.

Hra nemá pevný maximální počet levelů.

# 4. Herní obrazovka a rozložení

Použij centrální rozložení s následujícími částmi:

### A. Horní lišta – postup levely

Horní část obrazovky obsahuje horizontální ukazatel postupu.

Zobraz vždy 7 bublin:

- 3 předchozí levely.
- Aktuální level.
- 3 následující levely.

Každá bublina obsahuje číslo levelu.

Vizuální stavy:

**Dokončený level**
- Tlumenější, ale jasně odlišený vzhled.
- Může obsahovat drobnou ikonu potvrzení.
- Představuje již zvládnutý level.

**Aktuální level**
- Výrazně zvýrazněný.
- Větší než okolní bubliny.
- Výrazná barva, případně jemný glow.
- Musí být na první pohled jasné, kde se hráč nachází.

**Budoucí level**
- Méně výrazný.
- Vizuálně naznačuje pokračování.
- Může mít postupně se měnící barevný odstín, který pomáhá znázornit rostoucí obtížnost.

**Obchodní level**
- Každý desátý level je obchodní zastávka.
- Odliš ho od běžných levelů například ikonou košíku nebo obchodu.
- Jeho odlišnost musí být viditelná i ve chvíli, kdy se nachází mezi budoucími levely.
- Po dokončení desátého levelu se zobrazí obchod.

Ukazatel musí být dynamický. Při postupu se posouvá tak, aby aktuální level zůstal uprostřed.

Příklad pro level 10:

`7 – 8 – 9 – [10 🛒] – 11 – 12 – 13`

Příklad pro level 11:

`8 – 9 – 10 🛒 – [11] – 12 – 13 – 14`

Při prvních levelech zobraz pouze existující předchozí levely. Nepoužívej záporná čísla.

Přechod mezi levely animuj pomocí Framer Motion. Animace má být krátká, plynulá a nesmí zdržovat hru.

### B. Střed obrazovky – matematický úkol

Hlavní herní obsah bude uprostřed obrazovky.

Obsahuje:

- Označení aktuálního levelu.
- Případně označení obtížnosti.
- Velké a dobře čitelné zadání.
- Interaktivní způsob řešení.
- Okamžitou zpětnou vazbu.

Matematický příklad musí být hlavním vizuálním prvkem celé aplikace.

Používej dostatečně velkou typografii, jasné kontrasty a jednoduché ovládací prvky.

### C. Spodní část – herní zdroje

Ve spodní části obrazovky zobraz:

- Počet životů.
- Aktuální počet mincí.

Životy zobraz pomocí srdíček.

Mince zobraz pomocí výrazné ikony a číselné hodnoty.

Změny hodnot animuj:

- Ztráta života: krátká animace příslušného srdce.
- Získání mincí: krátká animace přírůstku.
- Doplnění života: výraznější pozitivní animace.

### D. Pravý panel – inventář

Na pravé straně obrazovky bude samostatný panel inventáře.

Zobrazuj zde nakoupené předměty a jejich počet.

Předměty:

1. Nápověda.
2. Přeskočení úkolu.
3. Lektvar života.

Každý předmět musí mít:

- Ikonu.
- Název.
- Počet kusů.
- Možnost použití, pokud je v daném herním stavu použitelný.

Předměty mohou být v inventáři zastoupeny více kusy.

Pokud hráč nemá žádný předmět určitého typu, zobraz jeho stav nenápadně nebo ho ponech v inventáři s nulovým počtem.

Při použití předmětu zobraz krátkou animaci a aktualizuj inventář.

# 5. Herní zdroje

## Životy

Výchozí počet: 5.

Maximální počet: 5.

Pravidla:

- Správná odpověď životy nemění.
- Každá chybná odpověď odebere přesně jedno srdce.
- Obtížnost úkolu nemá vliv na počet ztracených životů.
- Životy lze doplnit v obchodě pomocí předmětu.
- Při dosažení nuly hra okamžitě končí.

Životy se nesmí dostat pod nulu.

## Mince

Počáteční počet: 0.

Mince se získávají za správně vyřešené úkoly.

Výše odměny závisí na obtížnosti úlohy.

Výchozí ekonomika:

- Jednoduchá úloha: 2 mince.
- Střední úloha: 3 mince.
- Náročná úloha: 4–5 mincí.

Konkrétní odměnu ukládej přímo do vygenerovaného úkolu, aby se neměnila při vyhodnocení.

Za chybnou odpověď hráč nedostane žádné mince.

Použití nápovědy nesmí zrušit možnost získat odměnu, ale může snížit její výši. Pro MVP nastav snížení odměny o 50 %.

Přeskočení úkolu neposkytuje žádnou odměnu.

# 6. Inventář a předměty

Hráč může vlastnit více kusů každého předmětu.

Předměty jsou jednorázové a spotřebují se použitím.

## Nápověda

- Pomáhá při řešení aktuálního úkolu.
- Spotřebuje jeden kus.
- Zobrazí vhodnou nápovědu podle typu úlohy.
- U klasického výpočtu může například odhalit první krok výpočtu.
- U chybějícího čísla může ukázat nápovědu k inverzní operaci.
- U porovnávání může pomoci s porovnáním obou stran.

Nápověda nesmí automaticky prozradit správný výsledek.

Po použití se změní zadání nebo se zobrazí doplňující informace, ale hráč musí stále sám odpovědět.

## Přeskočení úkolu

- Spotřebuje jeden kus.
- Okamžitě dokončí aktuální level.
- Hráč neztratí život.
- Nezíská mince za tento úkol.
- Následuje další level nebo obchodní zastávka, pokud právě dokončil level končící na 10.

## Lektvar života

- Spotřebuje jeden kus.
- Doplní jeden život.
- Maximální počet životů je 5.
- Nelze ho použít při plném počtu životů.

Předměty lze používat pouze v odpovídajících herních stavech.

# 7. Obchod

Obchod se otevře po dokončení každého desátého levelu.

Příklad:

- Level 10 → obchod.
- Level 20 → obchod.
- Level 30 → obchod.

Obchod není matematický úkol. Je to samostatná herní obrazovka.

Hráč si může vybrat, co koupí, nebo pokračovat bez nákupu.

Výchozí ceny:

| Předmět | Cena |
|---|---:|
| Nápověda | 5 mincí |
| Přeskočení úkolu | 8 mincí |
| Lektvar života | 12 mincí |

Obchod musí zobrazovat:

- Aktuální počet mincí.
- Nabídku předmětů.
- Ceny.
- Možnost nákupu.
- Počet kusů v inventáři.
- Tlačítko pro pokračování.

Pokud hráč nemá dost mincí, nákup není možný.

Pokud má hráč plný počet životů, lektvar života lze koupit, ale doporučuji zobrazit upozornění, že ho zatím nemůže využít. Alternativně lze nákup zablokovat – zvol jednodušší a přehlednější variantu.

Obchod má být vizuálně odlišný od herní obrazovky, ale zachovávat stejný designový jazyk.

Po kliknutí na pokračování se vygeneruje další úkol.

# 8. Systém levelů a obtížnosti

Hra je nekonečná.

Každý level obsahuje právě jeden matematický úkol.

Obtížnost roste plynule podle aktuálního levelu.

Nepoužívej pevné skoky mezi úrovněmi obtížnosti. Jednotlivé vlastnosti úloh se mají postupně měnit.

Pro výpočet obtížnosti vytvoř samostatnou funkci:

`getDifficulty(level: number): number`

Vrací hodnotu v rozsahu 0–100.

Použij například nelineární křivku, která se zpočátku zvyšuje pomalu a postupně zrychluje. Konkrétní průběh musí být snadno konfigurovatelný.

Obtížnost ovlivňuje:

1. Velikost čísel.
2. Dostupné matematické operace.
3. Pravděpodobnost jednotlivých typů úloh.
4. Komplexitu příkladů.
5. Pravděpodobnost náročnější varianty zadání.

## Počáteční matematická oblast

Hra začíná sčítáním a odčítáním.

Počáteční rozsah je do 20.

V prvních levelech používej zejména jednoduché příklady s malými čísly.

Postupně přidávej:

- Větší čísla.
- Přechod přes desítku.
- Náročnější odčítání.
- Chybějící čísla.
- Porovnávání.
- Vícekrokové příklady.

## Násobení a dělení

Násobení a dělení se přidávají až ve vyšších levelech.

Nesmí se objevit příliš brzy.

Jejich pravděpodobnost se musí zvyšovat postupně.

Nejdříve generuj jednoduché násobení a dělení s malými čísly.

Při dělení prozatím generuj pouze příklady s celočíselným výsledkem.

Například:

- 3 × 4
- 5 × 2
- 12 ÷ 3
- 20 ÷ 5

S rostoucí obtížností zvyšuj velikost čísel a komplexitu.

Důležité: odemčení nové operace nesmí způsobit náhlý skok v obtížnosti. Nové operace přimíchávej do generování postupně.

# 9. Generátor matematických úloh

Toto je jedna z nejdůležitějších částí aplikace.

Vytvoř samostatný generátor nezávislý na React komponentách.

Generátor musí být deterministicky testovatelný a musí vracet kompletní objekt úlohy.

## Podporované typy úloh

### A. Klasický výpočet

Příklad:

`8 + 7 = ?`

Hráč vypočítá výsledek.

### B. Chybějící číslo

Příklad:

`8 + ? = 15`

Hráč dopočítá neznámou hodnotu.

Podporuj různé pozice chybějícího čísla, pokud je zadání matematicky smysluplné.

### C. Porovnávání

Příklad:

`8 + 5 ? 7 + 4`

Hráč vybere:

- <
- >
- =

Obě strany musí být matematicky vyhodnocené.

### D. Vícekrokový příklad

Příklad:

`(8 + 5) - 3 = ?`

Tento typ úlohy přidávej až ve vyšších levelech.

## Vážený výběr

Každý typ úlohy musí mít vlastní váhu.

Váhy se odvozují od obtížnosti levelu.

Na začátku výrazně preferuj klasické výpočty.

Postupně zvyšuj pravděpodobnost:

- Chybějících čísel.
- Porovnávání.
- Vícekrokových úloh.

Stejně tak postupně zvyšuj pravděpodobnost násobení a dělení.

Použij vážený náhodný výběr, nikoliv rovnoměrnou náhodnost.

Konkrétní váhy centralizuj do konfiguračního souboru, aby bylo možné ladit průběh hry bez úprav samotného generátoru.

## Obtížnost konkrétního příkladu

Každý příklad musí mít vlastní kategorii:

- easy
- medium
- hard

Obtížnost příkladu ovlivňuje zejména:

- Výši odměny.
- Výběr čísel.
- Přechod přes desítku.
- Počet operací.
- Komplexitu zadání.

Nespoléhej pouze na velikost výsledného čísla. Například 8 + 7 může být pro začátečníka náročnější než 12 + 2, přestože má menší výsledek.

## Vyvážená náhodnost

Nastav variabilitu tak, aby:

- Většina příkladů odpovídala aktuálnímu levelu.
- Občas se objevil jednodušší příklad.
- Občas se objevil náročnější příklad.
- Nevznikaly extrémní skoky.
- Stejný příklad se neopakoval v několika po sobě jdoucích levelech.
- Nestávalo se, že hráč dostane několik naprosto stejných typů zadání za sebou.

Vytvoř jednoduchou ochranu před opakováním pomocí historie posledních například 5 úloh.

## Validace

Každá vygenerovaná úloha musí splňovat:

- Má jednoznačnou správnou odpověď.
- Odpověď odpovídá zadání.
- Výsledek je v povoleném rozsahu daného levelu.
- Nevznikají záporné výsledky, pokud je daná úroveň nepovoluje.
- Dělení je beze zbytku.
- Neobsahuje matematicky neplatné kombinace.

Generátor nesmí nikdy vrátit neúplnou nebo neplatnou úlohu.

# 10. Mechanika odpovídání

Použij kombinaci několika způsobů odpovídání.

Všechny musí být přizpůsobené dítěti ve věku 6–7 let.

Pro MVP implementuj:

1. Výběr z několika odpovědí.
2. Vlastní zadání výsledku pomocí číselné klávesnice.
3. Výběr znaku při porovnávání.
4. Doplňování chybějícího čísla.

Nepoužívej v MVP složité drag-and-drop mechaniky.

Výběr způsobu odpovídání odvozuj od typu úlohy.

U klasických výpočtů střídej výběr odpovědi a vlastní zadání.

U porovnávání zobraz tři jasně oddělené možnosti.

U chybějícího čísla můžeš použít výběr nebo vlastní zadání.

## Okamžité vyhodnocení

Jakmile hráč vybere odpověď nebo potvrdí zadaný výsledek:

- Okamžitě ji vyhodnoť.
- Zobraz vizuální zpětnou vazbu.
- Při správné odpovědi přičti mince.
- Při chybné odpovědi odeber jedno srdce.
- Krátce zobraz správné řešení při chybě.
- Potom automaticky pokračuj na další level.

Nepoužívej další potvrzovací tlačítko po vyhodnocení.

U číselné klávesnice použij potvrzovací tlačítko pro odeslání výsledku. Po odeslání ale vyhodnocuj okamžitě.

Zabraň opakovanému odeslání stejné odpovědi.

# 11. Herní stavy

Vytvoř explicitní systém herních stavů.

Doporučené stavy:

- `start`
- `playing`
- `feedback`
- `shop`
- `gameOver`

Přechody:

`start → playing`

`playing → feedback`

`feedback → playing`

`feedback → shop` při dokončení levelu dělitelném 10

`feedback → gameOver` při ztrátě posledního života

`shop → playing`

`gameOver → start` při restartu

Při dosažení nula životů nesmí hráč pokračovat do dalšího levelu ani otevřít obchod.

Předcházej chybám způsobeným rychlým opakovaným klikáním.

Herní logiku odděl od prezentačních komponent.

# 12. Konec hry

Po ztrátě všech životů zobraz samostatnou obrazovku Game Over.

Zobraz:

- Dosažený level.
- Nejlepší dosažený level.
- Celkový počet správných odpovědí.
- Celkový počet chybných odpovědí.
- Získané mince během hry.

Nabídni tlačítko „Hrát znovu“.

Při restartu:

- Nastav level na 1.
- Nastav životy na 5.
- Nastav mince na 0.
- Vyprázdni inventář.
- Resetuj statistiky aktuální hry.
- Vygeneruj nový první úkol.

Nejlepší dosažený level zachovej.

## LocalStorage

Ukládej pouze nejlepší dosažený level.

Použij bezpečné načítání a ukládání:

- Ošetři neplatná data.
- Ošetři chybějící hodnoty.
- Při chybě localStorage hra musí stále fungovat.

Herní postup se neukládá. Po obnovení stránky začne nová hra.

# 13. Vizuální styl

Styl: barevná arkádová hra.

Cílová skupina: děti 6–7 let.

Designové principy:

- Výrazné, ale harmonické barvy.
- Velké a přehledné prvky.
- Jasná vizuální hierarchie.
- Přátelský charakter.
- Hravé detaily a drobné animace.
- Žádný zbytečný vizuální chaos.
- Žádné dlouhé texty.
- Jednoduché ikony a symboly.
- Dostatečně velké klikací plochy.

Vyhni se vzhledu administrace, dashboardu nebo klasické webové aplikace.

Hra má působit jako skutečná malá arkádová hra.

Používej zaoblené karty, bubliny, výrazné číselné prvky a jemné stíny.

Nedělej z každé části samostatnou kartu. Zachovej kompaktní a soudržnou herní obrazovku.

## Animace

Použij Framer Motion pro:

- Přechody mezi levely.
- Zvýraznění aktuální bubliny.
- Získání mincí.
- Ztrátu života.
- Správnou a chybnou odpověď.
- Otevírání obchodu.
- Použití předmětu.
- Game Over.

Animace mají být krátké, přirozené a přiměřené věku dítěte.

Dbej na to, aby animace neblokovaly ovládání zbytečně dlouho.

Respektuj `prefers-reduced-motion`.

# 14. Zvuk

Zvukové efekty jsou součástí MVP.

Připrav jednoduché efekty pro:

- Správnou odpověď.
- Chybnou odpověď.
- Získání mincí.
- Ztrátu života.
- Nákup v obchodě.
- Použití předmětu.
- Game Over.

Nepoužívej automatické přehrávání hudby.

Zvuk musí být možné vypnout a zapnout.

Při prvním spuštění respektuj pravidla prohlížeče ohledně přehrávání zvuku před uživatelskou interakcí.

Použij vlastní jednoduché zvuky nebo zvuky s vhodnou licencí. Nepřidávej neověřené externí zvukové zdroje.

Pokud je zvuk vypnutý, všechny herní mechaniky musí fungovat normálně.

# 15. Doporučená struktura projektu

Udržuj logiku oddělenou od UI.

Příklad struktury:

```text
src/
├── components/
│   ├── game/
│   │   ├── GameLayout.tsx
│   │   ├── LevelProgress.tsx
│   │   ├── MathTask.tsx
│   │   ├── TaskRenderer.tsx
│   │   ├── AnswerOptions.tsx
│   │   ├── NumberPad.tsx
│   │   ├── HeartsDisplay.tsx
│   │   ├── CoinsDisplay.tsx
│   │   └── InventoryPanel.tsx
│   ├── shop/
│   │   ├── ShopScreen.tsx
│   │   └── ShopItem.tsx
│   ├── game-over/
│   │   └── GameOverScreen.tsx
│   └── ui/
│       ├── Button.tsx
│       └── ...
├── game/
│   ├── engine/
│   │   ├── gameReducer.ts
│   │   ├── gameActions.ts
│   │   └── gameTypes.ts
│   ├── generator/
│   │   ├── generateTask.ts
│   │   ├── generateCalculation.ts
│   │   ├── generateMissingNumber.ts
│   │   ├── generateComparison.ts
│   │   ├── generateMultiStep.ts
│   │   ├── difficulty.ts
│   │   ├── weights.ts
│   │   └── validation.ts
│   ├── economy/
│   │   ├── rewards.ts
│   │   └── shopConfig.ts
│   └── inventory/
│       └── inventoryActions.ts
├── hooks/
│   └── useGame.ts
├── services/
│   ├── storage.ts
│   └── sound.ts
├── config/
│   └── gameConfig.ts
├── App.tsx
└── main.tsx
```

Strukturu můžeš přizpůsobit existujícímu projektu. Nevytvářej soubory bez důvodu.

# 16. TypeScript modely

Navrhni typy pro:

- GameState
- GamePhase
- MathTask
- TaskType
- TaskDifficulty
- Operation
- InventoryItem
- Inventory
- ShopItem
- PlayerStats

Příklad základního typu úlohy:

```ts
type TaskType =
  | "calculation"
  | "missing-number"
  | "comparison"
  | "multi-step";

type TaskDifficulty = "easy" | "medium" | "hard";

type Operation = "+" | "-" | "*" | "/";

interface MathTask {
  id: string;
  type: TaskType;
  difficulty: TaskDifficulty;
  question: string;
  answer: number | string;
  reward: number;
  operands: number[];
  operation?: Operation;
  hint?: string;
}
```

Typy uprav podle skutečných potřeb jednotlivých úloh. Nepoužívej `any`.

# 17. Testování

Připrav alespoň základní automatizované testy pro herní logiku a generátor.

Ověř:

1. Správná odpověď přičte mince.
2. Chybná odpověď odebere přesně jedno srdce.
3. Životy nikdy neklesnou pod nulu.
4. Při nule životů nastane Game Over.
5. Přeskočení spotřebuje předmět a nepřidá mince.
6. Nápověda se správně spotřebuje.
7. Lektvar doplní jeden život, maximálně do pěti.
8. Obchod se otevře po levelech 10, 20, 30 atd.
9. Nákup není možný bez dostatečného počtu mincí.
10. Generátor vytváří matematicky platné úlohy.
11. Dělení nemá zbytek.
12. Obtížnost se s rostoucím levelem postupně zvyšuje.
13. Násobení a dělení se nezačnou objevovat příliš brzy.
14. Výběr úloh odpovídá nastaveným vahám.
15. LocalStorage správně uchovává nejlepší level.

Generátor musí umožňovat předání vlastního random zdroje nebo seedu, aby bylo možné testovat konkrétní situace.

# 18. Akceptační kritéria MVP

Aplikace je dokončena, pokud:

- Lze spustit novou hru.
- První level obsahuje jednoduchý příklad sčítání nebo odčítání.
- Každý level obsahuje právě jeden úkol.
- Správné odpovědi přidávají mince.
- Chybné odpovědi odebírají jedno srdce.
- Po dokončení levelu se zobrazí další level.
- Obtížnost postupně roste.
- Generátor nabízí různé typy matematických úloh.
- Násobení a dělení se přidávají až později.
- Každý desátý level otevře obchod.
- V obchodě lze nakoupit předměty.
- Předměty lze používat z inventáře.
- Při ztrátě všech životů hra končí.
- Lze zahájit novou hru.
- Nejlepší dosažený level se ukládá lokálně.
- Zvuk lze vypnout a zapnout.
- UI odpovídá definovanému rozložení.
- Aplikace nemá chyby v konzoli.
- TypeScript neobsahuje neodůvodněné typové obcházení.

# 19. Zásady implementace

- Nejprve dokonči funkční herní logiku.
- Potom implementuj hlavní herní UI.
- Následně přidej obchod a inventář.
- Potom animace a zvuky.
- Nakonec proveď testování a vyvážení.
- Neimplementuj funkce, které nejsou součástí MVP.
- Nevytvářej zbytečně komplikovaný systém.
- Herní pravidla centralizuj do konfiguračních souborů.
- Generátor musí být nezávislý na UI.
- Herní stav musí mít jednoznačný zdroj pravdy.
- Vyhni se duplicitnímu ukládání stejné hodnoty do několika stavů.
- Při změnách zachovávej funkční části projektu.

Výsledkem má být plně funkční, vizuálně atraktivní a zábavná matematická survival hra pro dítě ve věku 6–7 let.

Nejde o demonstrační prototyp s nefunkčními tlačítky. Všechny popsané herní mechaniky musí být skutečně implementované a vzájemně propojené.