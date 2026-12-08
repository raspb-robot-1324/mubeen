# مُبِين (Mubeen)

Arabic news + short stories reader with highlight-to-learn: select any word or sentence for **translation** and **definition**. News also shows **harakat** (تشكيل). Stories use the same highlight flow without harakat. Free to use.

## Features

- Arabic news from public RSS (BBC Arabic, France 24, Al Jazeera) plus sample articles
- Category filters: سياسة، اقتصاد، تقنية، رياضة، ثقافة، تعليم، بيئة، صحة…
- Stories sections: قصص قصيرة، حكايات، من الحياة (highlight translate/define, no harakat)
- English translation with rejection of Arabic-only false results
- RTL iPhone-friendly UI; Safari → Share → Add to Home Screen

## Run locally

```bash
npm install
npm run dev
```

Open `http://127.0.0.1:3456`.

## Notes

- Live RSS depends on upstream feed availability; sample articles and stories always work.
- No accounts and no paid APIs required.
