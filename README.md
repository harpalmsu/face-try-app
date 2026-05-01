# FaceTry

FaceTry helps users upload a selfie and preview how they might look with different facial, cosmetic, and beauty changes before making any real-world decisions.

## Target Audience

The app is designed for women ages 18 to 55 who want to explore aesthetic changes in a private, realistic, and easy-to-use way.

## Core Idea

Users upload an image of themselves and the app generates a full set of predefined appearance previews. The goal is to help users explore possibilities before considering treatments, makeup, styling, or cosmetic procedures.

After one upload, the app should create 15 to 20 different generated images using common beauty and facial change ideas.

## MVP Scope

- Build as a web app.
- Use real AI image editing from the first MVP.
- Use OpenRouter API for image generation.
- Use exact model slug: `google/gemini-3.1-flash-image-preview`.
- No login required.
- Use local storage for MVP session data and generated result references.
- Prioritize fast generation speed.
- Generate realistic results that are not too aggressive.
- Keep prompts gentle and natural.
- Preserve the user's identity and natural facial features.
- Create a beautiful gallery experience for generated results.

## Visual Layout Direction

The app should use the uploaded makeup collage reference as the visual direction.

The results screen should feel like a polished beauty inspiration board. It should show many close-up face previews in a bold collage layout, similar to editorial beauty content. The layout should work especially well on mobile.

Key layout ideas:

- Tall, scrollable collage layout.
- Multiple generated face images shown together.
- Close-up crops that highlight eyes, lips, skin, brows, and face shape.
- Strong visual contrast and premium beauty styling.
- Clear labels for each generated look.
- Original image available for before-and-after comparison.
- Large text may be used for categories, but it should not hide important facial details.

## Common Facial Cosmetic Procedures To Support

Source direction: based on facial cosmetic procedure lists and trend reports from ASPS, AAFPRS, and the American Board of Facial Cosmetic Surgery.

- Rhinoplasty / nose reshaping
- Revision rhinoplasty
- Upper eyelid surgery / upper blepharoplasty
- Lower eyelid surgery / lower blepharoplasty
- Facelift / rhytidectomy
- Mini facelift / partial facelift
- Neck lift
- Brow lift / forehead lift
- Chin augmentation / genioplasty
- Jawline contouring
- Cheek augmentation / cheek implants
- Facial fat grafting / fat transfer
- Lip lift
- Buccal fat removal
- Submental liposuction / double-chin reduction
- Otoplasty / ear reshaping
- Hair restoration / hairline enhancement
- Thread lift
- Botox-style neurotoxin smoothing
- Dermal filler injections
- Lip filler / lip augmentation
- Cheek filler
- Under-eye filler / tear trough filler
- Non-surgical nose filler
- Laser skin resurfacing
- Chemical peel
- Microneedling
- Laser hair removal
- Skin tightening treatment
- Fat-dissolving injections

## Product Principles

- Keep the experience simple and beginner-friendly.
- Make previews look realistic, not cartoonish.
- Respect user privacy and treat face images as sensitive data.
- Do not present previews as guaranteed medical or cosmetic results.
- Help users explore options without making them feel pressured to change.
- Avoid aggressive edits that make the user look like a different person.

## Privacy Notes

Uploaded images should only be used to create the requested preview. For the MVP, session data and generated result references can be kept in local storage. The app should avoid long-term server storage unless the user clearly chooses to save images.

## Current Status

This project now has an MVP web app using Node.js with vanilla HTML, CSS, and JavaScript. Image generation uses OpenRouter with `google/gemini-3.1-flash-image-preview`.

## Planned User Flow

1. Upload a selfie.
2. App generates 15 to 20 predefined beauty and facial change previews.
3. View the results in a collage-style layout.
4. Compare the original selfie with each generated version.
5. Save or discard selected results.

## Development Commands

Copy `.env.example` to `.env`, add `OPENROUTER_API_KEY`, then start the app. The server loads `.env` automatically.

- **Install:** no install needed for the current no-dependency MVP
- **Dev:** `npm run dev`
- **Build:** no build step yet
- **Test:** `npm test`
- **Lint:** no lint command yet
