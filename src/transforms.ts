import { Beans, Grinder, Grounds } from "./types"

export const grind = (grinder: Grinder, beans: Beans): Grounds => ({
  kind: "grounds",
  grams: beans.grams,
  grindSize: grinder.grindSize,
})
