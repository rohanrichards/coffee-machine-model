import { recipe } from "./recipe.js"
import type { Grinder, Portafilter, Machine, Water, Milk } from "./types.js"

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
