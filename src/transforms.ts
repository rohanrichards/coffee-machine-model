import { Beans, Grinder, Grounds, Portafilter, Puck } from "./types"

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
