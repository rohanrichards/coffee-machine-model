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
