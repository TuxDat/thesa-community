# Contributing

Thanks for helping. There are three ways to take part, from easiest to most hands-on.

## 1. Share from the app (no GitHub needed)

Open the Macro Simulator at [trythesa.com](https://trythesa.com), set the dials, and press **Share this scenario with the community**. Feature ideas and votes go on [trythesa.com/community](https://trythesa.com/community).

## 2. Open an issue

[Suggest a scenario](../../issues/new/choose) using the form, [suggest a design change](../../issues/new?template=design.yml) with a sketch or mockup, or report a calculator bug. Please never post account details or personal information in a public issue; email support@trythesa.com instead.

## 3. Send a pull request

1. Fork this repository and create a branch.
2. Add one file per scenario in `scenarios/`, named after its `id` (for example `scenarios/oil-shock.json` with `"id": "oil-shock"`). Copy an existing file as a starting point.
3. Check it:
   ```bash
   node scripts/validate.mjs
   node --test
   ```
4. Open the pull request. The same checks run automatically, and a maintainer reviews every change.

### Scenario rules

- **Title:** 3–60 characters. **Story:** up to 280 characters (optional). **Author:** 1–30 characters (a first name or a handle; it is shown publicly).
- All six dials, each inside its range (see the [README](README.md)).
- **Describe a world, not a trade.** No tickers (`$XYZ`), links, "buy now", "you should", guarantees or hype. Words like "sell-off" or "short-term" are fine.
- Titles must be unique.
- By contributing a scenario, you agree to share it under [CC BY 4.0](scenarios/LICENSE.md). Code contributions are under the [MIT licence](LICENSE).

### Dashboard cards

Build and preview cards in the playground (`cd playground && npm install && npm run dev`). The full guide, including the data each card receives and the rules, is in [cards/README.md](cards/README.md). Before opening a pull request, run `node scripts/check-cards.mjs` from the repository root and `npm test` from `playground/`. Cards are contributed under the MIT licence.

### Calculator changes

Keep the calculators free of dependencies, and add a test in `test/` for any change to the maths. If a change affects the numbers people see on trythesa.com, explain why in the pull request.

## How scenarios reach the app

Once a pull request is merged, a maintainer runs `node scripts/to-sql.mjs > import.sql` and applies it to the Thesa database. Scenarios with a title that already exists are skipped.

Please follow the [Code of Conduct](CODE_OF_CONDUCT.md).
