# HerPrior

HerPrior is a mobile-first symptom translator that helps people describe symptoms in standard medical terms and prepare questions to discuss with a healthcare professional.

**Live app:** https://herprior.lovable.app

## What it does

- Accepts a symptom description or one of two built-in example scenarios.
- Matches the text locally against built-in keyword rules and displays a corresponding example summary, medical terms, and discussion checklist.
- Keeps matching in the browser; symptom text is not sent to a server or stored.

HerPrior is an informational tool, not a medical device or diagnosis. Its results are predefined examples and should not be treated as clinical assessments. Discuss health concerns with a qualified healthcare professional.

## Development

Requirements: Node.js and npm.

```sh
npm install
npm run dev
```

## Available scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the local development server |
| `npm run build` | Create a production build |
| `npm run preview` | Preview the production build |
| `npm run lint` | Run ESLint |
| `npm test` | Run tests |
