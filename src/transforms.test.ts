import { grind, dose, tamp, extract, steam, assemble } from "./transforms.js"
import type { Beans, Grinder, Grounds, Portafilter, Puck, Machine, Water, Milk, Espresso, SteamedMilk } from "./types.js"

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
