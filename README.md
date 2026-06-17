# Bundle Builder — Frontend Take-Home

A multi-step security-system **bundle builder** with a live **review panel**, built with
Next.js (App Router). The shopper assembles a system through a 4-step accordion on the left;
the panel on the right recalculates in real time as selections change.

> Rebuild of the Figma design: a two-column experience that stays usable and coherent
> from desktop down to a phone.

---

## Quick start

Requires **Node 18.18+** (developed on Node 20/23).

```bash
npm install
npm run dev        # http://localhost:3000
```

Production build:

```bash
npm run build
npm run start      # http://localhost:3000
```

It builds and runs from a clean clone with no extra setup.

---

## Tech & architecture

| Concern | Choice |
| --- | --- |
| Framework | **Next.js 14 (App Router)** + TypeScript |
| Styling | **Tailwind CSS** (design tokens in `tailwind.config.ts`) |
| Server data | Catalog **prefetched on the server** and **dehydrated → hydrated** with React Query |
| Backend (bonus) | Route handler at **`/api/catalog`** serves the JSON |
| Client state | **Zustand** store for the shopper's configuration |
| Persistence | **localStorage** via "Save my system for later" |
| Loading | **Skeleton loaders** while the client restores saved state |

### Data flow

```
src/data/catalog.json                 ← single JSON source of truth (data-driven)
        │
        ├─ getCatalogFromSource()      → server prefetch (page.tsx) → dehydrate → HydrationBoundary
        └─ GET /api/catalog            → client React Query refetch path (bonus backend)
                  │
   useCatalog() (React Query, hydrated instantly, no client refetch on load)
                  │
        Catalog (products, prices, variants, seed quantities)
                  │
   ┌──────────────┴───────────────┐
   Builder (accordion + cards)     ReviewPanel (grouped lines + totals)
   └──────────────┬───────────────┘
        useBundleStore (Zustand): quantities, active variant, plan, open step
                  │
        localStorage  ←  "Save my system for later"
```

The catalog (products/prices) is **server data**; the shopper's **selection** is client state.
Pricing is derived, not stored — `src/lib/pricing.ts` turns `catalog + selection` into the
review groups and totals, so the panel and the "N selected" counts are always consistent.

### Server-side request + hydration

`src/app/page.tsx` is a Server Component. It prefetches the catalog into a `QueryClient`,
dehydrates the cache, and passes it to a client `HydrationBoundary`. The client's
`useCatalog()` reads from the hydrated cache, so there is **no client-side catalog fetch on
first load** — the data is rendered server-side and handed over. `/api/catalog` exists as a
real backend route and is the query function used for any client refetch.

### Skeleton loaders

The catalog is available immediately (server-hydrated), but the **shopper's selection lives
in `localStorage` and is client-only**. To avoid a server/client hydration mismatch, the
interactive UI renders **skeletons on the server and on first client paint**, then swaps to
the real builder/review once the Zustand store has restored from storage. Because both the
server-hydrated data and the stored selection resolve almost instantly, the skeleton is held
for a short **minimum display time** (`MIN_SKELETON_MS` in `BundleBuilderPage`) so the loading
state is actually perceptible instead of flashing by in one frame. The skeleton shapes mirror
the real layout (`components/ui/Skeletons.tsx`).

### Motion / micro-interactions

Tasteful, CSS-only animations (no animation library), all disabled under
`prefers-reduced-motion`:

- **Accordion** expands/collapses with a smooth `grid-template-rows: 0fr → 1fr` height
  transition; the chevron rotates 180°.
- **Quantity steppers** — buttons depress on press (`active:scale`); the number "pops" each
  time it changes.
- **Variant chips** depress on press; **product cards** lift slightly on hover and animate the
  selected-border transition; the discount **badge** fades in.
- **Review panel** — line items **fade/slide in** as variants appear; the savings callout pops
  when the amount changes; Checkout/Save buttons depress and their confirmation text fades in.

### Favicon

A brand mark (shield + camera lens on the brand purple) lives at `src/app/icon.svg`, which the
App Router serves as the site favicon automatically.

---

## Implemented requirements

- **4-step accordion** — Step 1 open on load; expand/collapse; each header shows
  `STEP X OF 4`, icon, title, and a right-side state (`N selected` + up/down chevron).
  The expanded step ends with a **Next: …** button that advances.
- **Product cards** — optional discount badge, image, title, description, Learn More,
  variant selector, quantity stepper, and compare-at + active pricing. Each product renders
  only the elements it has (no badge / no variants where the design omits them). A card with
  quantity > 0 shows the **selected (purple-border)** state.
- **Variant selector with per-variant quantities** — each color has its **own count**. The
  card's stepper is bound to the **active variant** (select Blue → stepper shows Blue's
  count; Red's count is untouched). The review panel lists **every variant with count > 0 as
  its own line**.
- **Quantity steppers kept in sync** — card and review-panel steppers share one Zustand
  store keyed by `productId:variantId`; changing one updates everything.
- **Live review panel** — items grouped under **Cameras / Sensors / Accessories / Plan**,
  each with thumbnail, name, its own stepper, and pricing; plus shipping row,
  satisfaction-guarantee badge, financing line, **total** (pre-discount struck through),
  savings callout, **Checkout**, and **Save my system for later**.
- **Seeded initial state** — `catalog.json` carries the seed quantities/plan so the app
  loads looking like the design (pre-populated cameras, sensors, accessory, and plan).
- **Persistence** — *Save my system for later* writes the configuration to `localStorage`;
  on reload / return it is **restored exactly** (quantities, active variants, and plan).
- **Checkout** — placeholder inline confirmation ("Order confirmed — thank you!").
- **Responsive** — two-column (sticky review) on wide desktops (≥1280px); single column with
  full-width cards from iPad Pro portrait (1024px) down to ~360px phones, so the two-column
  layout never squeezes the cards on mid-size tablets.

---

## Notable decisions & tradeoffs

- **Prices are computed (`unit × quantity`), not hardcoded per line.** This is what makes the
  total recalculate live. Seeding the design's quantities and the card unit prices reproduces
  the design's **savings of $50.92** exactly. The one place my computed numbers differ from the
  static mock is the *Wyze Cam Pan v3* line: the mock shows `$47.98` for qty 2, but
  `2 × $34.98 = $69.96`. The mock's figure is internally inconsistent (its own struck-through
  total and savings only reconcile with `$69.96`), so I use the computed, self-consistent value.
  Resulting total is **$209.87** (the mock prints `$187.89`, which under-counts that line).
- **Persistence is explicit (on the Save link), not auto-save.** This matches the link's intent
  ("build → save → leave → return"). A first visit with no saved system seeds the design
  defaults. (Switching to auto-persist would be a one-line change to call `saveSystem()` on
  every mutation.)
- **Plan is single-select**; the other steps are quantity-based. The **Wyze Sense Hub** is
  marked `required` so its stepper is locked and it shows **FREE** (with a struck-through
  compare price), as in the design.
- **Real product imagery** was extracted from the provided SVG exports into `public/images/`
  so the cards use the actual photography rather than placeholders.
- **Financing** ("as low as $X/mo") is a derived `total / 12` figure — illustrative, since the
  formula isn't specified.
- **Selected-chip styling**: the active variant gets a subtle teal ring (per the design). As the
  brief allowed, the focus was the selection/quantity behavior flowing through to the panel.
- **Backend bonus**: implemented as a Next.js route handler (`/api/catalog`) rather than a
  separate server, keeping it to one runnable app.

### Known limitations

- On the **widest desktop two-column** layout, the only 3-variant product (Wyze Cam v4) wraps
  its color chips onto a second line because the card is narrow; on tablet/phone (full-width
  cards) all chips sit in one row. Functionally identical either way.
- The sensors and "extra protection" steps include a faithful subset of products (the design
  only fully details the cameras step); they are fully data-driven and easy to extend in
  `catalog.json`.

---

## Project structure

```
src/
  app/
    layout.tsx              # fonts, global shell
    page.tsx                # server prefetch + dehydrate
    providers.tsx           # React Query + HydrationBoundary
    api/catalog/route.ts    # backend route serving the JSON (bonus)
  components/
    BundleBuilderPage.tsx   # data hookup + skeleton gating + layout
    builder/                # Builder, AccordionStep, ProductCard, PlanCard, VariantSelector
    review/                 # ReviewPanel, ReviewLine
    ui/                     # QuantityStepper, PriceTag, Skeletons
    icons.tsx
  data/catalog.json         # the JSON data source (products, prices, variants, seeds)
  hooks/useCatalog.ts
  lib/                      # types, catalog access, pricing, formatting
  store/useBundleStore.ts   # Zustand store + localStorage persistence
public/images/              # product photography (extracted from the design)
```
