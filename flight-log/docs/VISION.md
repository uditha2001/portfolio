# Product vision

Create an immersive space exploration portfolio for Uditha Imesh, a software developer. The astronaut is Uditha’s presence in the world: the main character visitors meet, the narrator who introduces his work in the first person, and the guide who invites them to explore. Give the adventure its own identity through the familiar cyan Earth horizon, a recognizable character performance and a conversation that lets the visitor decide what happens next.

## Scene 1 — First contact

First contact is the approved design for the next homepage introduction. On entry, begin with the astronaut seated on Earth. He stands up, bends into a natural jump, lands, finds his balance and waves his hand toward the visitor. Coordinate the camera framing, body movement and dialogue so the wave reads as a greeting. The astronaut’s lines replace the static introductory greeting and identity text in the scene.

Reveal the following dialogue in order with a natural typewriter effect. Give each sentence time to be read.

> Hello, fellow galaxy members!
>
> I'm Uditha Imesh, a software developer.
>
> Would you like to explore my universe and get to know me?

After the question, present two equally accessible choices in this order:

1. **Yes, let's explore!**
2. **Maybe later.**

Accepting starts the spaceship launch. Deferring earns a friendly acknowledgement and leaves two paths open: reconsider the invitation or browse the portfolio directly. Keep contact and CV actions reachable from the first screen.

## The exploration journey

| Scene | Visitor experience | Acceptance condition |
|---|---|---|
| 1 — First contact | Uditha introduces himself and offers an adventure. | The visitor can accept, defer and reconsider, or skip the introduction. Direct access is available before dialogue finishes. |
| 2 — Spaceship launch | The astronaut responds enthusiastically, approaches the ship and boards it. The engines power up, the ship lifts off Earth and the camera follows it into space. | The actions read in order. A visitor can skip to the planetary system at any point during launch. |
| 3 — Planetary system | Uditha introduces five named destinations in a fictional solar system. | Each destination has a distinctive silhouette, a readable name and a plain-language portfolio category. Mouse, touch and keyboard users can select the same five destinations. |
| 4 — Planetary travel | Uditha acknowledges the chosen destination. The ship turns, travels and approaches. Clouds or atmospheric fog briefly fill the view and give way to the environment. | The selected name carries through from acknowledgement to arrival. The visitor can shorten or skip the flight. Reduced motion and lightweight mode offer immediate entry. |
| 5 — Planet exploration | Visitors explore readable portfolio content within five distinct environments. | Every destination has the same Return to galaxy action. Returning restores orientation and focus in the system without replaying the introduction or launch. |

## Destinations and content

| Destination | Purpose | Material to present |
|---|---|---|
| Nexora | Professional experience | A technological city organizes a chronological timeline of employers, roles, dates, responsibilities and achievements. |
| Quantaris | Academic research | A scientific laboratory presents research questions, methods, evaluation and the documented status of each study. |
| Forgeon | Software projects | An engineering workshop showcases the problem, Uditha’s contribution, technologies and documented outcomes. Include screenshots and links when supplied. |
| Skillara | Technical skills | A technological knowledge centre groups verified skills by discipline. Link to examples of their use where the portfolio supports the connection. |
| Echo Station | Contact information and CV | A communications station provides email, configured professional profiles and a clearly labeled CV download. |

## Professional access and quality

- From the first screen, provide Skip introduction, direct portfolio navigation, Download CV and Contact. Use category names alongside the fictional names so a recruiter can find experience without learning the map. Both paths use the same content.
- Keep text and navigation usable on a small touchscreen, with a keyboard and with assistive technology. Offer a lightweight view with normal text and links when 3D is unavailable. Reduced motion keeps the dialogue and choices and bypasses camera travel, flight and fog.
- Audio is optional and disabled by default. Dialogue, departure, destination selection and arrival must be understandable in silence.
- Give each location an identity that reflects its purpose. Carry the astronaut, lighting cues, typography, focus treatment and navigation language across the journey. Keep departures and arrivals brief, skippable and free of compulsory replays.
- Target integrated graphics and an 8 GB computer. Load the chosen environment on demand, reuse shared assets and release the previous environment. Apply the [graphics quality contract](ARCHITECTURE.md) and measure performance before declaring success.
- Maintain the owner’s local content workflow. Separate factual portfolio records and dialogue from scene rendering so both guided and direct navigation can share the same accessible interface.

## Delivery boundary

This is the target experience for future implementation. The running site is still the single illustrated home with a seated astronaut and static introductory text. The public CV edition, new character and spaceship assets, and final environmental artwork remain outstanding. The [storyboard](STORYBOARD.md) specifies dialogue, transitions, scene acceptance checks and open decisions.

## Content authority

The existing profile describes an Associate Software Engineer based in Sri Lanka. Use the owner-supplied CV and subsequent corrections for factual changes. Preserve the distinction between a study, an evaluation, a published finding and a measured outcome. The editor retains two roles, 12 skills and five project entries for possible later use. Recheck counts against `src/content.json` when editing.
