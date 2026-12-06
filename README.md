# Bonnetjes

Een bonnetjes-scanner voor zelfstandigen en kleine bedrijven in België. Je trekt een foto van een kasticket of uploadt een PDF-factuur, AI leest de handelaar, datum, het totaal en de btw per tarief uit, jij controleert het en je exporteert alles in één keer voor je boekhouder.

![Een bonnetje nakijken](docs/review.png)

## Wat het doet

- **Scannen**: foto's of PDF's slepen, meerdere tegelijk, of op je gsm meteen een foto nemen. Grote foto's worden in de browser verkleind voor ze vertrekken.
- **AI-extractie**: Claude leest handelaar, btw-nummer, datum, totaal, btw per tarief (0, 6, 12, 21%), betaalwijze, categorie en de lijnen op het ticket. Het antwoord komt terug als gevalideerde JSON (structured output met een Zod-schema).
- **Mens in de lus**: elk bonnetje komt eerst in "To review". Velden waar de AI twijfelt krijgen een markering, en je ziet het origineel naast het formulier.
- **Controles**: klopt de som van de btw-lijnen met het totaal, is het btw-tarief Belgisch, klopt de btw bij het bedrag, is het btw-nummer geldig (modulo 97), ligt de datum niet in de toekomst, en heb je dit bonnetje al eens gescand. Goedkeuren kan pas als de rode controles opgelost zijn.
- **Overzicht**: uitgaven per maand en per categorie, en de betaalde btw per tarief.
- **Export**: CSV met puntkomma's (opent meteen goed in Excel met Belgische instellingen), btw per tarief in aparte kolommen.
- **Privacy**: bonnetjes en foto's blijven in je eigen browser (IndexedDB). De server bewaart niets; een scan gaat één keer naar de AI om uitgelezen te worden.

Het idee komt van de onkostenmodules in pakketten zoals Odoo, waar het automatisch uitlezen van bonnetjes en aankoopfacturen een van de AI-functies is die zich het snelst terugverdient.

![Overzicht](docs/overview.png)

## Stack

| Laag | Technologie |
|---|---|
| Framework | Next.js 16 (App Router, route handlers, Cache Components), React 19, TypeScript |
| Interface | Tailwind CSS 4, lucide-icons, licht en donker thema |
| AI | Anthropic Claude via `@anthropic-ai/sdk`, structured output met Zod |
| Opslag | IndexedDB in de browser (`idb`) |
| Tests | Vitest (validatie, btw-berekening, CSV, statistieken) |

## Starten

Vereisten: Node 20 of nieuwer en pnpm.

```bash
pnpm install
cp .env.example .env.local   # optioneel: ANTHROPIC_API_KEY invullen
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

**Zonder API-sleutel** draait de app in demomodus. Klik op een van de voorbeeldbonnetjes (Bakery, Fuel station, Restaurant): die worden uitgelezen met meegeleverde gegevens, zodat je de hele flow kan proberen. Andere bestanden vul je dan zelf in. **Met een sleutel** leest Claude elk bonnetje echt uit; een scan kost ongeveer een cent aan API-kosten.

Andere commando's:

```bash
pnpm test        # unit tests
pnpm typecheck   # TypeScript
pnpm lint        # ESLint
pnpm build       # productiebuild
python3 scripts/make-samples.py   # voorbeeldbonnetjes opnieuw genereren
```

## Structuur

```
src/app/                pagina's (scannen, bonnetjes, overzicht) en API-routes
src/app/api/extract     ontvangt een bestand en geeft de uitgelezen velden terug
src/components/         formulier, btw-editor, uploadzone, lijsten
src/lib/receipt.ts      datamodel en Zod-schema
src/lib/validation.ts   controles (btw, totalen, btw-nummer, dubbels)
src/lib/extract/        prompt, Claude-aanroep en demomodus
public/samples/         verzonnen voorbeeldbonnetjes
```

De voorbeeldbonnetjes en hun handelaars zijn verzonnen.

## Licentie

MIT, zie [LICENSE](LICENSE). Gebouwd door [Kenjy Parent](https://github.com/Kenjy7).
