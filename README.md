# مُبِين (Mubeen)

Arabic news + short stories reader with highlight-to-learn: select any word or sentence for **translation**, **definition**, and **harakat** (تشكيل). Free to use.

## Features

- Arabic news from public RSS (BBC Arabic, France 24, Al Jazeera) plus sample articles
- Category filters: سياسة، اقتصاد، تقنية، رياضة، ثقافة، تعليم، بيئة، صحة…
- Stories sections: قصص قصيرة، حكايات، من الحياة (same highlight translate/define/harakat flow)
- English translation with rejection of Arabic-only false results
- High-quality free tashkeel via the offline `ichkil` ONNX model (downloads once, then local)
- RTL iPhone-friendly UI; Safari → Share → Add to Home Screen

## Run locally

```bash
npm install
npm run dev
```

Open `http://127.0.0.1:3456`.

The first تشكيل request downloads a ~22 MB model from Hugging Face and caches it; later lookups stay offline.

## Notes

- Live RSS depends on upstream feed availability; sample articles and stories always work.
- No accounts and no paid APIs required.
