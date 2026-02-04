// === Raw Materials ===
export type Beans = { kind: "beans"; grams: number; roast: string }
export type Water = { kind: "water"; ml: number; tempC: number }
export type Milk = { kind: "milk"; ml: number; fat: "whole" | "oat" | "skim" }

// === Intermediate States ===
export type Grounds = { kind: "grounds"; grams: number; grindSize: "fine" | "medium" | "coarse" }
export type Puck = { kind: "puck"; grams: number; grindSize: "fine" | "medium" | "coarse"; tamped: boolean }
export type SteamedMilk = { kind: "steamed-milk"; ml: number; foamRatio: number }

// === Outputs ===
export type Espresso = { kind: "espresso"; ml: number; crema: boolean }
export type Drink = { kind: "drink"; name: string; espresso: Espresso; milk?: SteamedMilk }

// === Equipment (stateless tools that transform things) ===
export type Grinder = { grindSize: "fine" | "medium" | "coarse" }
export type Portafilter = { capacity: number }
export type Machine = { boilerTempC: number; pressureBar: number }
export type SteamWand = { pressureBar: number }
