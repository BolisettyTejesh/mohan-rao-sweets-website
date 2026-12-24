# Mohan Rao Sweets — Website

A modern, responsive website for **Mohan Rao Sweets**, a neighbourhood sweet shop in **Repalle, Andhra Pradesh, India** (Beside Akshaya Hotel).

Built with **React 19**, **Vite 6**, **TypeScript**, and **Tailwind CSS v4**, featuring seamless **English | తెలుగు (Telugu)** language switching.

## Key Features

- **Brand Aesthetic**: Warm cream (`#F8F1E5`), burgundy (`#641E28`), muted gold (`#C49A52`), and dark cocoa (`#342820`) palette with **Playfair Display**, **Inter**, and **Noto Sans Telugu** typography.
- **Full Bilingual Support (English | తెలుగు)**: Centralized translation dictionary (`src/i18n/translations.ts`) with natural Andhra Pradesh Telugu Unicode script, subtle crossfade transitions, scroll-position preservation, and `localStorage` persistence.
- **Conversion-Focused**: Click-to-call (`tel:`) links across navigation, hero, gallery, location, contact, footer, and a sticky mobile call bar; plus Google Maps directions and an honest SMS-based enquiry composer (no fake online form storage).
- **Verified Information Only**: No invented history, awards, ratings, postal codes, GPS coordinates, prices, or delivery claims. Provisional sweet categories and sample photographs are clearly marked for owner review.
- **Centralized Owner Configuration**: Update contact details, verified Google Maps embed URL, menu categories, prices, and photos from a single file (`src/config/business.ts`).

## Project Structure

```text
├── index.html                  # SEO metadata, Open Graph tags, Google Fonts, JSON-LD
├── public/
│   ├── favicon.svg             # Minimal gold emblem favicon
│   └── images/                 # Replaceable product & editorial photographs
├── src/
│   ├── config/business.ts      # Central editable business, media & menu config
│   ├── i18n/
│   │   ├── translations.ts     # English & Telugu translation dictionary
│   │   └── LanguageContext.tsx # Language state, transition & localStorage persistence
│   ├── components/             # Reusable section & UI components
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css               # Tailwind v4 design tokens & Telugu typography rules
├── vercel.json                 # Vite deployment settings for Vercel
└── package.json
```

## Local Development

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
npm run preview
```

## Updating Content Before Launch

1. **Replace Photos**: Replace the sample images in `public/images/` with owner-approved shop and sweet photographs (keeping the same filenames, or updating paths in `src/config/business.ts`).
2. **Update Menu & Prices**: Edit `SWEET_CATEGORIES` in `src/config/business.ts` and matching Telugu/English descriptions in `src/i18n/translations.ts`. Set `price` to display verified pricing and set `isPlaceholder: false`.
3. **Add Verified Map**: Paste the verified Google Maps embed `src` URL into `BUSINESS.mapEmbedUrl` inside `src/config/business.ts`. The editable map placeholder automatically switches to the live embedded map.

## Deployment

- **Framework Preset**: Vite
- **Build Command**: `npm run build`
- **Output Directory**: `dist`

Once connected to GitHub, any push to the `main` branch automatically triggers a new production deployment on Vercel.

---

&copy; 2026 Mohan Rao Sweets. All Rights Reserved.
