// Coto Makassar: one concrete Indonesian recipe (dish, ingredients
// with amounts, clear steps) for the One Perfect Dish bounty.
// Gate: /output/entry.txt must be UTF-8 text of 1-1000 characters.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// Revised after the v1 draft failed the 1000-char gate at 1508 chars:
// compressed to field density (grouped ingredient lines, terse steps)
// while keeping every amount, timing and doneness cue, and restoring
// the peanut "golden" cue and bumbu "smooth" cue the first cut dropped.
const recipe = `COTO MAKASSAR — peanut soup
Serves 4, 1h30. Peanut-dark broth over buras; beef yields at a touch.

Ingredients: 500g beef brisket (sandung lamur), cubed; 200g paru (lung), boiled 20 min, cubed (optional)
1.5L air cucian beras (rice-rinse water)
Bumbu: 8 shallots, 5 garlic, 4 candlenuts, 2cm ginger, 1 tsp coriander, ½ tsp cumin, ½ tsp pepper
2 lemongrass, 3cm galangal, bruised; 3 bay; ¼ nutmeg
100g peanuts, toasted golden, ground fine; 2 tbsp tauco; 3 tbsp oil; 2 tsp salt; 1 tsp palm sugar
Serve: buras/ketupat, sambal tauco, lime, scallion, celery, fried shallots

1. Beef in rice water: simmer 10 min, skim; add lemongrass, galangal, bay, nutmeg; low 60 min, tender.
2. Blend bumbu smooth; fry in oil, medium, 5 min till fragrant, oil beading.
3. Stir in paste, peanut, tauco; low 15 min till spoon-coating, deep brown; paru last 5 min.
4. Season; taste: savoury, peanut-rich, tauco funk. Cube beef, return.
5. Ladle over buras, scatter garnish; sambal tauco + lime — squeeze, eat steaming.`;

// Kit gate: 1-1000 characters, not whitespace only.
const charCount = [...recipe].length;
if (charCount < 1 || charCount > 1000) {
  throw new Error(`Recipe must be 1-1000 characters, got ${charCount}`);
}
if (recipe.trim().length === 0) {
  throw new Error("Recipe must not be whitespace only");
}
// Required sections: dish title, ingredients, serving line, steps.
for (const section of ["COTO MAKASSAR", "Ingredients:", "Bumbu:", "Serve:"]) {
  if (!recipe.includes(section)) {
    throw new Error(`Recipe missing required section: ${section}`);
  }
}
// Amounts present: weights, volume, spoons and the bumbu counts.
for (const amount of ["500g", "200g", "1.5L", "100g", "tbsp", "tsp", "8 shallots"]) {
  if (!recipe.includes(amount)) {
    throw new Error(`Recipe missing amount marker: ${amount}`);
  }
}
// Regional identity markers that make this coto, not generic beef soup.
for (const marker of ["sandung lamur", "air cucian beras", "tauco", "buras", "paru"]) {
  if (!recipe.includes(marker)) {
    throw new Error(`Recipe missing authenticity marker: ${marker}`);
  }
}
// Five numbered steps, each with its own timing or doneness cue:
// tender beef, fragrant/oil-beading paste, spoon-coating broth,
// a taste check, and the steaming serve.
// NB: require whitespace after the step number so the "1.5L" ingredient
// line is not miscounted as a step.
const steps = recipe.split("\n").filter((l) => /^[1-5]\.\s/.test(l));
if (steps.length !== 5) {
  throw new Error(`Recipe must have 5 numbered steps, got ${steps.length}`);
}
const stepCues = [/60 min, tender/, /fragrant, oil beading/, /spoon-coating/, /taste:/, /steaming/];
steps.forEach((step, i) => {
  if (!stepCues[i].test(step)) {
    throw new Error(`Step ${i + 1} lacks its doneness cue: ${step}`);
  }
  if (i < 3 && !/\d+ min/.test(step)) {
    throw new Error(`Step ${i + 1} lacks a timing: ${step}`);
  }
});

const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, "entry.txt"), recipe, "utf8");
