# Coffee Machine Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Model a coffee machine as functional TypeScript - transforming beans and milk into espresso drinks via a fluent recipe builder.

**Architecture:** Pure transformation functions (`grind`, `dose`, `tamp`, `extract`, `steam`, `assemble`) that convert materials between states. A `Recipe` builder class provides a fluent API that chains these transforms. Types enforce valid state transitions.

**Tech Stack:** TypeScript, ts-node, Node.js

---

## Task 1: Define Core Types

**Files:**
- Modify: `src/types.ts`

**Step 1: Update types.ts with complete type definitions**

```typescript
// === Raw Materials ===
export type Beans = { kind: "beans"; grams: number; roast: string }
export type Water = { kind: "water"; ml: number; tempC: number }
export type Milk = { kind: "milk"; ml: number; fat: "whole" | "oat" | "skim" }

// === Intermediate States ===
export type Grounds = { kind: "grounds"; grams: number; grindSize: GrindSize }
export type Puck = { kind: "puck"; grams: number; grindSize: GrindSize; tamped: boolean }
export type SteamedMilk = { kind: "steamed-milk"; ml: number; foamRatio: number }

// === Outputs ===
export type Espresso = { kind: "espresso"; ml: number; crema: boolean }
export type Drink = { kind: "drink"; name: string; espresso: Espresso; milk?: SteamedMilk }

// === Equipment ===
export type GrindSize = "fine" | "medium" | "coarse"
export type Grinder = { grindSize: GrindSize }
export type Portafilter = { capacity: number }
export type Machine = { boilerTempC: number; brewPressureBar: number; steamPressureBar: number }
```

**Step 2: Verify types compile**

Run: `cd F:/Documents/GitHub/coffee-machine && npx tsc --noEmit`
Expected: No errors

**Step 3: Commit**

```bash
git add src/types.ts
git commit -m "feat: define core types for materials, states, and equipment"
```

---

## Task 2: Implement Grinding Transform

**Files:**
- Create: `src/transforms.ts`
- Create: `src/transforms.test.ts`

**Step 1: Write the failing test**

```typescript
import { grind } from "./transforms"
import { Beans, Grinder } from "./types"

describe("grind", () => {
  it("transforms beans into grounds with grinder's size", () => {
    const beans: Beans = { kind: "beans", grams: 18, roast: "medium" }
    const grinder: Grinder = { grindSize: "fine" }

    const grounds = grind(grinder, beans)

    expect(grounds).toEqual({
      kind: "grounds",
      grams: 18,
      grindSize: "fine",
    })
  })
})
```

**Step 2: Run test to verify it fails**

Run: `cd F:/Documents/GitHub/coffee-machine && npx ts-node --esm node_modules/jest/bin/jest.js src/transforms.test.ts`

Note: We need jest first. Install it:
Run: `cd F:/Documents/GitHub/coffee-machine && npm install -D jest ts-jest @types/jest && npx ts-jest config:init`

Then run: `cd F:/Documents/GitHub/coffee-machine && npx jest src/transforms.test.ts`
Expected: FAIL - cannot find module './transforms'

**Step 3: Write minimal implementation**

```typescript
import { Beans, Grinder, Grounds } from "./types"

export const grind = (grinder: Grinder, beans: Beans): Grounds => ({
  kind: "grounds",
  grams: beans.grams,
  grindSize: grinder.grindSize,
})
```

**Step 4: Run test to verify it passes**

Run: `cd F:/Documents/GitHub/coffee-machine && npx jest src/transforms.test.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add src/transforms.ts src/transforms.test.ts jest.config.js package.json package-lock.json
git commit -m "feat: add grind transform"
```

---

## Task 3: Implement Dose and Tamp Transforms

**Files:**
- Modify: `src/transforms.ts`
- Modify: `src/transforms.test.ts`

**Step 1: Write the failing tests**

Add to `src/transforms.test.ts`:

```typescript
import { grind, dose, tamp } from "./transforms"
import { Beans, Grinder, Grounds, Portafilter } from "./types"

describe("dose", () => {
  it("loads grounds into portafilter as untamped puck", () => {
    const grounds: Grounds = { kind: "grounds", grams: 18, grindSize: "fine" }
    const portafilter: Portafilter = { capacity: 20 }

    const puck = dose(portafilter, grounds)

    expect(puck).toEqual({
      kind: "puck",
      grams: 18,
      grindSize: "fine",
      tamped: false,
    })
  })
})

describe("tamp", () => {
  it("compresses puck and marks as tamped", () => {
    const puck = { kind: "puck" as const, grams: 18, grindSize: "fine" as const, tamped: false }

    const tamped = tamp(puck)

    expect(tamped).toEqual({
      kind: "puck",
      grams: 18,
      grindSize: "fine",
      tamped: true,
    })
  })
})
```

**Step 2: Run test to verify it fails**

Run: `cd F:/Documents/GitHub/coffee-machine && npx jest src/transforms.test.ts`
Expected: FAIL - dose is not exported / tamp is not exported

**Step 3: Write minimal implementation**

Add to `src/transforms.ts`:

```typescript
import { Beans, Grinder, Grounds, Portafilter, Puck } from "./types"

export const dose = (portafilter: Portafilter, grounds: Grounds): Puck => ({
  kind: "puck",
  grams: grounds.grams,
  grindSize: grounds.grindSize,
  tamped: false,
})

export const tamp = (puck: Puck): Puck => ({
  ...puck,
  tamped: true,
})
```

**Step 4: Run test to verify it passes**

Run: `cd F:/Documents/GitHub/coffee-machine && npx jest src/transforms.test.ts`
Expected: PASS (3 tests)

**Step 5: Commit**

```bash
git add src/transforms.ts src/transforms.test.ts
git commit -m "feat: add dose and tamp transforms"
```

---

## Task 4: Implement Extract Transform

**Files:**
- Modify: `src/transforms.ts`
- Modify: `src/transforms.test.ts`

**Step 1: Write the failing test**

Add to `src/transforms.test.ts`:

```typescript
import { grind, dose, tamp, extract } from "./transforms"
import { Puck, Machine, Water } from "./types"

describe("extract", () => {
  it("pulls espresso from tamped puck", () => {
    const puck: Puck = { kind: "puck", grams: 18, grindSize: "fine", tamped: true }
    const machine: Machine = { boilerTempC: 93, brewPressureBar: 9, steamPressureBar: 1.5 }
    const water: Water = { kind: "water", ml: 50, tempC: 93 }

    const espresso = extract(machine, puck, water)

    expect(espresso).toEqual({
      kind: "espresso",
      ml: 36,  // standard 2:1 ratio from 18g
      crema: true,
    })
  })
})
```

**Step 2: Run test to verify it fails**

Run: `cd F:/Documents/GitHub/coffee-machine && npx jest src/transforms.test.ts`
Expected: FAIL - extract is not exported

**Step 3: Write minimal implementation**

Add to `src/transforms.ts`:

```typescript
import { Beans, Grinder, Grounds, Portafilter, Puck, Machine, Water, Espresso } from "./types"

export const extract = (machine: Machine, puck: Puck, water: Water): Espresso => ({
  kind: "espresso",
  ml: puck.grams * 2,  // 2:1 ratio
  crema: puck.tamped && machine.brewPressureBar >= 9,
})
```

**Step 4: Run test to verify it passes**

Run: `cd F:/Documents/GitHub/coffee-machine && npx jest src/transforms.test.ts`
Expected: PASS (4 tests)

**Step 5: Commit**

```bash
git add src/transforms.ts src/transforms.test.ts
git commit -m "feat: add extract transform"
```

---

## Task 5: Implement Steam Transform

**Files:**
- Modify: `src/transforms.ts`
- Modify: `src/transforms.test.ts`

**Step 1: Write the failing test**

Add to `src/transforms.test.ts`:

```typescript
import { grind, dose, tamp, extract, steam } from "./transforms"
import { Machine, Milk } from "./types"

describe("steam", () => {
  it("steams milk with target foam ratio", () => {
    const machine: Machine = { boilerTempC: 93, brewPressureBar: 9, steamPressureBar: 1.5 }
    const milk: Milk = { kind: "milk", ml: 150, fat: "oat" }

    const steamed = steam(machine, milk, 0.3)

    expect(steamed).toEqual({
      kind: "steamed-milk",
      ml: 150,
      foamRatio: 0.3,
    })
  })
})
```

**Step 2: Run test to verify it fails**

Run: `cd F:/Documents/GitHub/coffee-machine && npx jest src/transforms.test.ts`
Expected: FAIL - steam is not exported

**Step 3: Write minimal implementation**

Add to `src/transforms.ts`:

```typescript
import { ..., Milk, SteamedMilk } from "./types"

export const steam = (machine: Machine, milk: Milk, targetFoamRatio: number): SteamedMilk => ({
  kind: "steamed-milk",
  ml: milk.ml,
  foamRatio: targetFoamRatio,
})
```

**Step 4: Run test to verify it passes**

Run: `cd F:/Documents/GitHub/coffee-machine && npx jest src/transforms.test.ts`
Expected: PASS (5 tests)

**Step 5: Commit**

```bash
git add src/transforms.ts src/transforms.test.ts
git commit -m "feat: add steam transform"
```

---

## Task 6: Implement Assemble Transform

**Files:**
- Modify: `src/transforms.ts`
- Modify: `src/transforms.test.ts`

**Step 1: Write the failing tests**

Add to `src/transforms.test.ts`:

```typescript
import { grind, dose, tamp, extract, steam, assemble } from "./transforms"
import { Espresso, SteamedMilk } from "./types"

describe("assemble", () => {
  it("creates drink with espresso and milk", () => {
    const espresso: Espresso = { kind: "espresso", ml: 36, crema: true }
    const milk: SteamedMilk = { kind: "steamed-milk", ml: 150, foamRatio: 0.3 }

    const drink = assemble("latte", espresso, milk)

    expect(drink).toEqual({
      kind: "drink",
      name: "latte",
      espresso,
      milk,
    })
  })

  it("creates drink without milk (espresso shot)", () => {
    const espresso: Espresso = { kind: "espresso", ml: 36, crema: true }

    const drink = assemble("espresso", espresso)

    expect(drink).toEqual({
      kind: "drink",
      name: "espresso",
      espresso,
      milk: undefined,
    })
  })
})
```

**Step 2: Run test to verify it fails**

Run: `cd F:/Documents/GitHub/coffee-machine && npx jest src/transforms.test.ts`
Expected: FAIL - assemble is not exported

**Step 3: Write minimal implementation**

Add to `src/transforms.ts`:

```typescript
import { ..., Drink } from "./types"

export const assemble = (name: string, espresso: Espresso, milk?: SteamedMilk): Drink => ({
  kind: "drink",
  name,
  espresso,
  milk,
})
```

**Step 4: Run test to verify it passes**

Run: `cd F:/Documents/GitHub/coffee-machine && npx jest src/transforms.test.ts`
Expected: PASS (7 tests)

**Step 5: Commit**

```bash
git add src/transforms.ts src/transforms.test.ts
git commit -m "feat: add assemble transform"
```

---

## Task 7: Implement Recipe Builder - Basic Structure

**Files:**
- Create: `src/recipe.ts`
- Create: `src/recipe.test.ts`

**Step 1: Write the failing test**

```typescript
import { recipe } from "./recipe"
import { Grinder, Portafilter, Machine, Water, Milk } from "./types"

describe("Recipe builder", () => {
  it("builds a complete latte", () => {
    const grinder: Grinder = { grindSize: "fine" }
    const portafilter: Portafilter = { capacity: 20 }
    const machine: Machine = { boilerTempC: 93, brewPressureBar: 9, steamPressureBar: 1.5 }
    const water: Water = { kind: "water", ml: 50, tempC: 93 }
    const milk: Milk = { kind: "milk", ml: 150, fat: "oat" }

    const latte = recipe("latte")
      .beans(18, "medium")
      .grind(grinder)
      .dose(portafilter)
      .tamp()
      .pull(machine, water)
      .steam(machine, milk, 0.3)
      .combine()
      .build()

    expect(latte).toEqual({
      kind: "drink",
      name: "latte",
      espresso: { kind: "espresso", ml: 36, crema: true },
      milk: { kind: "steamed-milk", ml: 150, foamRatio: 0.3 },
    })
  })

  it("builds a plain espresso", () => {
    const grinder: Grinder = { grindSize: "fine" }
    const portafilter: Portafilter = { capacity: 20 }
    const machine: Machine = { boilerTempC: 93, brewPressureBar: 9, steamPressureBar: 1.5 }
    const water: Water = { kind: "water", ml: 50, tempC: 93 }

    const shot = recipe("espresso")
      .beans(18, "dark")
      .grind(grinder)
      .dose(portafilter)
      .tamp()
      .pull(machine, water)
      .build()

    expect(shot).toEqual({
      kind: "drink",
      name: "espresso",
      espresso: { kind: "espresso", ml: 36, crema: true },
      milk: undefined,
    })
  })
})
```

**Step 2: Run test to verify it fails**

Run: `cd F:/Documents/GitHub/coffee-machine && npx jest src/recipe.test.ts`
Expected: FAIL - cannot find module './recipe'

**Step 3: Write minimal implementation**

```typescript
import {
  Beans, Grinder, Portafilter, Machine, Water, Milk,
  Grounds, Puck, Espresso, SteamedMilk, Drink,
} from "./types"
import { grind, dose, tamp, extract, steam, assemble } from "./transforms"

class Recipe {
  private name: string
  private _beans?: Beans
  private _grounds?: Grounds
  private _puck?: Puck
  private _espresso?: Espresso
  private _steamedMilk?: SteamedMilk

  constructor(name: string) {
    this.name = name
  }

  beans(grams: number, roast: string): this {
    this._beans = { kind: "beans", grams, roast }
    return this
  }

  grind(grinder: Grinder): this {
    if (!this._beans) throw new Error("No beans to grind")
    this._grounds = grind(grinder, this._beans)
    return this
  }

  dose(portafilter: Portafilter): this {
    if (!this._grounds) throw new Error("No grounds to dose")
    this._puck = dose(portafilter, this._grounds)
    return this
  }

  tamp(): this {
    if (!this._puck) throw new Error("No puck to tamp")
    this._puck = tamp(this._puck)
    return this
  }

  pull(machine: Machine, water: Water): this {
    if (!this._puck) throw new Error("No puck to extract from")
    this._espresso = extract(machine, this._puck, water)
    return this
  }

  steam(machine: Machine, milk: Milk, foamRatio: number): this {
    this._steamedMilk = steam(machine, milk, foamRatio)
    return this
  }

  combine(): this {
    // No-op, just for readability in the chain
    return this
  }

  build(): Drink {
    if (!this._espresso) throw new Error("No espresso - did you pull a shot?")
    return assemble(this.name, this._espresso, this._steamedMilk)
  }
}

export const recipe = (name: string): Recipe => new Recipe(name)
```

**Step 4: Run test to verify it passes**

Run: `cd F:/Documents/GitHub/coffee-machine && npx jest src/recipe.test.ts`
Expected: PASS (2 tests)

**Step 5: Commit**

```bash
git add src/recipe.ts src/recipe.test.ts
git commit -m "feat: add fluent recipe builder"
```

---

## Task 8: Update Index with Example Usage

**Files:**
- Modify: `src/index.ts`

**Step 1: Update index.ts with example**

```typescript
import { recipe } from "./recipe"
import { Grinder, Portafilter, Machine, Water, Milk } from "./types"

// Set up equipment
const grinder: Grinder = { grindSize: "fine" }
const portafilter: Portafilter = { capacity: 20 }
const machine: Machine = { boilerTempC: 93, brewPressureBar: 9, steamPressureBar: 1.5 }

// Resources
const water: Water = { kind: "water", ml: 50, tempC: 93 }
const oatMilk: Milk = { kind: "milk", ml: 150, fat: "oat" }

// Make a latte
const latte = recipe("oat latte")
  .beans(18, "medium")
  .grind(grinder)
  .dose(portafilter)
  .tamp()
  .pull(machine, water)
  .steam(machine, oatMilk, 0.3)
  .combine()
  .build()

console.log("Made:", latte)

// Make a straight espresso
const espresso = recipe("espresso")
  .beans(18, "dark")
  .grind(grinder)
  .dose(portafilter)
  .tamp()
  .pull(machine, water)
  .build()

console.log("Made:", espresso)
```

**Step 2: Run to verify it works**

Run: `cd F:/Documents/GitHub/coffee-machine && npm start`
Expected: Outputs two drink objects to console

**Step 3: Run all tests**

Run: `cd F:/Documents/GitHub/coffee-machine && npx jest`
Expected: All tests pass

**Step 4: Commit**

```bash
git add src/index.ts
git commit -m "feat: add example usage in index"
```

---

## Task 9: Initialize Git and Final Cleanup

**Files:**
- Create: `.gitignore`

**Step 1: Create .gitignore**

```
node_modules/
dist/
*.js
!jest.config.js
```

**Step 2: Initialize git repo**

Run: `cd F:/Documents/GitHub/coffee-machine && git init`

**Step 3: Stage and commit everything**

```bash
git add .
git commit -m "initial commit: coffee machine functional model"
```

---

## Summary

After completing all tasks:
- 8 type definitions in `types.ts`
- 6 pure transform functions in `transforms.ts`
- Fluent `Recipe` builder in `recipe.ts`
- Example usage in `index.ts`
- 9 tests covering all transforms and the builder
