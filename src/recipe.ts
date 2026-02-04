import type {
  Beans, Grinder, Portafilter, Machine, Water, Milk,
  Grounds, Puck, Espresso, SteamedMilk, Drink,
} from "./types.js"
import { grind, dose, tamp, extract, steam, assemble } from "./transforms.js"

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
