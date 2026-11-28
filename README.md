# Toolshop Cypress tests

I used Cypress to automate the four Module 2 scenarios left after the Playwright assignment:

- M2-04 adds Combination Pliers to favorites and checks the favorites list.
- M2-05 updates the profile city and checks that it persists after a reload.
- M2-07 filters by Pliers, checks for Bolt Cutters and opens each listed product to verify its category.
- M2-08 completes checkout with the demo bank transfer form and checks the success message.

## Run locally

Use Node.js 22, 24 or 26 and have Chrome, Firefox and Edge installed.

```sh
npm ci
npm run test:all
```

To run one browser, use `npm run test:chrome`, `npm run test:firefox` or `npm run test:edge`. All three commands run headless.

The tests use the public Toolshop demo. Each run creates a separate demo customer for favorites, profile changes and checkout. The bank details are sample data.
