# design.md (locked)

Redesign 2027 for shubhamnaliyapara.com. Every page reads this file. Pages share colours, type and the signature; they differ only in layout.

## Idea
The site shows what Shubham delivers: a calendar filling with sales meetings. His world is an SDR's desk: the lead, the email, the reply, the calendar.

## Colours (brand, locked)
- Night Black #0B0C10: main ground
- Graphite #1C1D20: cards, thread messages, raised surfaces
- Off White #F2F4F1: text on dark, light panels (photo panel, logo band)
- Signal Yellow #FFC928: rare. Only the primary button and "Meeting booked / Booked" moments
- Ink #16171B: text on light
Priority: black, then off-white, then yellow.

## Type
- Display: Gloock 400 (self-hosted, fonts/gloock-latin-400-normal.woff2). Headings only, sentence case, one colour, letter-spacing about 0.
- Body: Poppins 400/500/600 (self-hosted). Labels, buttons, nav: Poppins, sentence case, untracked.
- No eyebrow labels, no tracked capitals, no one-word colour highlights, no italics for emphasis.

## Shape
- Buttons: pill, min 52px tall (44px+ on phone). Primary yellow with ink text; secondary outline.
- Radius: 14px messages and small cards, 18 to 22px panels and media.
- Container: 1240px max, gutters clamp(20px, 4vw, 48px).

## Signature
Yellow means a booked meeting. The hero thread ends on the yellow "Meeting booked" card; the 3D film ends on the yellow "Booked" slot.

## Photos
Shubham's cut-out always sits on the off-white panel so his black t-shirt and hair read clearly. Nothing ever overlaps his face or body.

## Motion
One signature moment (3D film, plays once in view). Hero thread messages appear once, one by one. Each later section gets at most one animation that explains something. transform and opacity only, no loops, reduced motion shows the final state.
