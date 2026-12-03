# Visual decisions

## Home composition

Use frames 1 and 5 of the supplied 1728 × 1117 desktop exports for the introduction and its expanded biography. Frames 2/6, 3 and 4/7 depict the retired project, skills and experience scenes. Anchor the identity and astronaut to the horizon. The landscape uses a centered crop and the canvas uses the same horizontal scale. Moving either layer independently exposes a second horizon.

| Element | Existing treatment | Constraint |
|---|---|---|
| Scene | Deep violet starfield, illustrated rock silhouettes, blue globe with a bright cyan edge | Keep the background, rotating cap and transparent pilot visually aligned. |
| Title | Original greeting artwork between fine rules, centered name in purple outline | Keep an accessible text equivalent for the raster greeting. |
| Type | Segoe UI body, narrow bold uppercase labels, heavy outlined name | The narrow stack starts with Barlow Condensed and falls back to installed system fonts. Font files are absent. Check wrapping on more than one platform. |
| Palette | Body background `#100c20`, foreground `#fcfaff`, lavender `#d7c4ff`, rule `#bda3ed`, panel `rgba(11,10,39,.85)` | Use these existing CSS variables for coherent extensions. Focus is cyan `#75f8ff`. |
| Controls | Brand top left, motion and contact top right, social links at left, framed open control over globe | Keep controls above decoration with visible keyboard focus and readable hit areas. |
| Biography | Translucent dark panel with opposing corner brackets, constrained height and internal scroll | Preserve text readability at narrow widths and keep the close action accessible. |

## Geometry and motion

At desktop size the heading starts at 14.8% of scene height, identity at 33%, and the pilot sits 39.4% above the bottom. The mobile layout changes at 760 CSS pixels. The scene currently has minimum heights, so short screens can require scrolling. Treat those measurements as the implementation baseline when reviewing a redesign.

The pilot has a single 0.85-second CSS landing entrance and a hover glow. Stars descend with staggered durations and delays. Earth turns beneath the pilot over approximately 95 seconds of active animation time. The pause control covers sky and Earth. Reduced motion suppresses the decorative layer and CSS animations. Preserve the seated image as a readable still frame.

## Asset credit

The Contact dialog credits Jayendra Awasthi, identifies the artwork as adapted, and links the original file and CC BY 4.0. Preserve that reachable credit with derivative exports. The local sources establish the credit currently shown. The original publisher’s license declaration still needs independent confirmation. Applicable CC BY terms include retaining supplied attribution, linking the license and indicating modifications. Record provenance separately for any replacement model, texture or clip. [Original community file](https://www.figma.com/community/file/1192903581929005722/space-themed-portfolio) · [Creative Commons license terms](https://creativecommons.org/licenses/by/4.0/)

## Planned galaxy environments

Carry the same framed text panels, focus treatment and readable navigation across five distinct landmarks. Identify each map target by silhouette and by name paired with its portfolio purpose. Proposed landmarks include Nexora’s timeline of city towers, Quantaris’s split laboratory dome, Forgeon’s open workshop gantry, Skillara’s tiered archives and Echo Station’s antenna array. Validate each at mobile scale and in a static view. The [scene storyboard](STORYBOARD.md) describes how each environment helps a visitor read its content. Final artwork and audio remain open.
