// tests/utils.test.ts
import { describe, it, expect } from "vitest"
import { formatCurrency, cn } from "@/lib/utils"

// Note: fr-FR locale uses U+202F (narrow no-break space) as thousands separator
// and U+00A0 (non-breaking space) before the currency symbol.
describe("formatCurrency", () => {
  it("formate un montant positif en EUR", () => {
    expect(formatCurrency(1234.56)).toBe("1 234,56 €")
  })

  it("formate zéro", () => {
    expect(formatCurrency(0)).toBe("0,00 €")
  })

  it("formate un montant négatif", () => {
    expect(formatCurrency(-50)).toBe("-50,00 €")
  })
})

describe("cn", () => {
  it("fusionne des classes Tailwind sans conflit", () => {
    expect(cn("px-2 py-1", "px-4")).toBe("py-1 px-4")
  })

  it("ignore les valeurs falsy", () => {
    expect(cn("base", false && "hidden", undefined)).toBe("base")
  })
})
