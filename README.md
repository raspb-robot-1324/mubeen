# مُبِين (Mubeen)

Arabic news reader with highlight-to-learn: select any word or sentence for **translation**, **definition**, and **harakat** (تشكيل). Built as a free, installable web app with an iPhone-friendly UI.

## Features

- Arabic news feed from public RSS sources (BBC Arabic, France 24, Al Jazeera) plus sample articles for learning
- Highlight Arabic text → bottom sheet with vocalized form, English translation, and definition
- Free stack: MyMemory translation, Wiktionary when available, local MSA dictionary fallback
- RTL interface; on iPhone open in Safari → Share → Add to Home Screen

## Run locally

```bash
npm install
npm run dev
```

Open `http://127.0.0.1:3456`.

## Notes

- Live RSS depends on upstream feed availability; sample articles always work.
- Heuristic harakat is labeled as educational when dictionary/Wiktionary has no vocalized form.
- No accounts and no paid APIs required.
