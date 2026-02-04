import { recipe } from "./recipe.js"
import type { Grinder, Portafilter, Machine, Water, Milk } from "./types.js"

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
