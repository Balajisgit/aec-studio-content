---
title: The Library audit: what to keep, merge, retire, widen and add (for the platform)
audience: platform
order: 5
about: Phase L1 of the Library plan. Every Object as it stands on 4 December 2026, the look-alikes, what a drawing's words find and miss today, size limits against real sizes, and the proposed action for each, for the owner to decide before anything changes.
---
# The Library audit (L1)

Phase L1 of *The Library plan*: a report, no changes. It covers the 80 Objects and 5 Layouts in the Library on 4 December 2026 (session 62). Each proposal below needs the owner's yes before L2 to L5 change anything.

## 1. What the Library holds

| Kind | Objects | Count |
|---|---|---|
| Walls and edges | 6 walls, parapet, railing, 2 fences, 2 gates | 12 |
| Openings | 3 doors, 2 windows | 5 |
| Floors and slabs | 5 floors, 5 older room finishes (hidden), 2 slabs | 12 |
| Structure | column, beam, ground beam, 2 stairs | 5 |
| Furniture | 15 for offices, 13 for houses, 2 pieces of decor | 30 |
| Sanitary and water | WC, wash basin, sink, health faucet, floor trap, rainwater outlet, overhead tank | 7 |
| Electrical | 3 lights, fan, socket, data outlet, switch board, CCTV | 8 |
| Site | plot setbacks | 1 |
| Layouts (room sets) | Double bedroom, Dining for 4, Kitchen run, Living set, Manager cabin | 5 |

The house side is thin: 5 openings and 13 pieces of house furniture.

## 2. What a drawing's words find today

92 names and labels a usual Indian house drawing uses were looked up with `library_find` (the Library as it is, one best match each).

| Result | Count | What it means |
|---|---|---|
| "All words" and right | 44 | bed, sofa, wardrobe, WC, wash basin, fridge, stair, parapet, railing, the kitchen run… |
| "All words" but **wrong** | 12 | The match is a false one, and nothing warns the tracer |
| "Some words" | 18 | A near thing is offered; using it would be a quiet swap |
| "None" | 18 | Missing |

**The 12 wrong matches** (the most harmful, because they look right):

| Asked for | Got | Why |
|---|---|---|
| D | Data or telephone outlet | A label is matched as letters inside any word |
| W | Brick wall 230 | Same |
| V | Floor, vinyl | Same |
| double door | Double bedroom (a room set) | The words are found apart, in its other text |
| side table | Cafe table for 4 | Only "table" is really there |
| floor lamp | Table lamp | Only "lamp" is really there |
| console | Entertainment unit | Its other name "media console" |
| loft | Overhead water tank | Its other name "loft tank" |
| car | Floor, carpet tile | "car" inside "carpet" |
| swing | Swing gate | A swing seat is not a gate |
| hob, L kitchen counter | Kitchen counter | The hob is part of it; an L run is not possible |

**"Some words" (18):** main door, pooja door, sliding door, French window, louvre window, main gate, compound wall, bedside table, dressing table, console table, dining table for 6, crockery unit, side counter, pooja unit, puja shelf, god-idols shelf, AC unit, toilet set.

**"None" (18):** D1, MD, PD, W1, LW, MG, ventilator, grill, dresser, rug, washing machine, IWC (Indian WC), post, portico post, sump, shoe rack, jhoola (swing seat), planter.

**What this says for L2:** two things are needed, not one.
1. Labels and other names on each Object (D, D1, MD, PD, W, W1, V, LW, MG, FR).
2. A change in how `library_find` matches: a short label or a word must match a whole word or a label, not letters inside another word; and "all words" must mean all the words are in that Object's own name, labels or other names, not scattered over its room uses.

## 3. Look-alikes, and what to do with each

| Group | Objects | Proposal |
|---|---|---|
| Doors | Single-leaf door, Glass door single leaf, Door (generic) | **Merge into one Door** with a `leaf` choice (timber, glass, flush) and a `type` choice (single, double, sliding, French, folding). Keep the generic one hidden as the placeholder. Retire the two others once projects have moved (L8) |
| Windows | Casement window, Window (generic) | **Merge into one Window** with a `type` choice (casement, sliding, fixed, louvre, ventilator) and a grill on or off. Generic stays hidden |
| Older room finishes | Room tiled, vinyl, carpet tile, polished concrete, generic | **Retire.** The five Floor Objects replaced them in R210; they are hidden already. Remove after checking no project still uses one |
| Showers | Shower, Shower cubicle | **Merge** into Shower cubicle with an open-screen choice; retire Shower |
| Benches | Bench for 2, 4, 6 | **Merge** into one Bench with a seats choice (office; can wait) |
| Meeting tables | Meeting table for 4, 8, 12 | **Merge** into one Meeting table with a seats choice (office; can wait) |
| Desks | Desk, Workstation, Training desk for 2 | **Keep.** Different things |
| Walls | Brick 230, Partition 115, Drywall 100, 2 glazed, generic | **Keep.** Different constructions, not look-alikes |
| Fences, gates, slabs | each a real one and a generic one | **Keep.** The generic one is the hidden placeholder, by design |
| Stairs | Stair (straight), Dog-leg stair | **Keep both** for now; an L-turn and a winder are missing |

**Filed under the wrong kind** (found only by luck when searching by kind):

| Object | Kind now | Should be |
|---|---|---|
| Fridge | furniture | appliance |
| Shower, Shower cubicle | furniture | sanitary |
| Interlocking LED ceiling light | furniture | light |
| Table lamp | furniture, and not in the catalogue tree at all | light, listed |

**Made for one project:** Geometric deer wall art and Interlocking LED ceiling light came from the Collab 01 deck. Keep, but they are decor for that scheme, not Library staples.

## 4. Size limits against real sizes

| Object | Limit now | Real-world | Proposal |
|---|---|---|---|
| Bed, length | 1950 to 2300 | Mattresses are 72, 75 and 78 inches long (1830, 1905, 1980); a bed frame adds 50 to 150 | **Widen** to 1850 to 2300. This is the limit that forced the bed larger than drawn on freestyle check new 4 |
| Bed, width | 900 to 2000 | Single 915, double 1220, queen 1525, king 1830 | Keep the range; **add presets** single, double, queen, king |
| Door, width | 600 to 1500 | Toilet 750, bedroom 900, main 1000 to 1200, double 1200 to 1800 | Keep for a single leaf; a **double** needs up to 1800 |
| Window, width and sill | 300 to 4000; sill 0 to 2400 | Ventilator about 600 x 450 at a 2100 sill | Fits already; needs the ventilator choice and its own symbol |
| Wardrobe, width | 500 to 2400, up to 4 doors | Built-in, wall to wall, up to 3600 | **Widen** to 3600 and 6 doors |
| Kitchen counter | straight only, 1000 to 4200 | L and U runs are usual | **Add** an L and a U choice, or room sets (L6) |
| Sofa | 1400 to 3000, straight | L-shaped sofas are usual | **Add** an L choice (it needs the mirror, now there) |
| Table | 700 to 3600 | Fine | Add presets for 4, 6 and 8 seats; a round choice |
| Dog-leg stair, width | 750 to 1800 | Houses use 750 to 1000 | Fine |
| WC, wash basin, column, parapet, gate | | | Fine |

## 5. What is missing

From the traces and the lookup above, in the order they hurt:

| Group | Missing |
|---|---|
| Openings | Double door, sliding door, French window, ventilator, louvre, grill (as variants of the one Door and the one Window) |
| Bedroom | Bedside table, dresser or dressing table, rug |
| Living and dining | Console table, floor lamp, crockery unit, shoe rack, swing seat (jhoola), planter; a dining table for 6 as a set |
| Pooja | Pooja unit or shelf |
| Kitchen and utility | Washing machine, a separate hob, a side counter |
| Toilet | Indian WC; a toilet set (WC, basin, health faucet) as a room set |
| Structure and outside | Portico post, compound wall, sump, loft (a storage slab over a door height) |
| Services | AC unit |

## 6. The proposed order of work

1. **L2, names and labels** (R228): labels and other names on every Object, and the two matching changes in `library_find`. Done when every row of section 2 comes back right or "none", never wrong.
2. **L3, variants and presets** (R227, R228): the one Door, the one Window, bed presets, the widened limits of section 4.
3. **L5, the gaps** (R227): section 5, the openings first.
4. **L8, retiring**: the older room finishes at once; the old doors, window and Shower after projects have moved.

## 7. For the owner to decide

| # | Question |
|---|---|
| 1 | Merge the doors into one Door and the windows into one Window, with choices, as in section 3? |
| 2 | Retire the five older room finishes now? |
| 3 | Move Fridge, the showers and the two lights to their right kinds? (Projects that use them keep working; the kind is a word on the Object) |
| 4 | Widen the limits as in section 4? |
| 5 | Leave the office merges (benches, meeting tables) for later? |
| 6 | Anything in section 5 you do not want in the Library, or anything missing from it? |
