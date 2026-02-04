import { Beans, Grinder, Grounds, Portafilter, Puck, Machine, Water, Espresso } from "./types"

export const grind = (grinder: Grinder, beans: Beans): Grounds => ({
  kind: "grounds",
  grams: beans.grams,
  grindSize: grinder.grindSize,
})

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

export const extract = (machine: Machine, puck: Puck, water: Water): Espresso => ({
  kind: "espresso",
  ml: puck.grams * 2,  // 2:1 ratio
  crema: puck.tamped && machine.brewPressureBar >= 9,
})
