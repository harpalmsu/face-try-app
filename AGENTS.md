# AGENTS.md

## Project Overview
- **Project:** FaceTry - an app where users upload a selfie and preview realistic facial and cosmetic changes before making real-world decisions.
- **Target user:** Women ages 18 to 55 who want to explore cosmetic, beauty, and facial aesthetic changes safely before doing anything permanent or expensive.
- **My skill level:** beginner
- **Stack:** Node.js web app with vanilla HTML, CSS, and JavaScript. Image generation uses OpenRouter API.

## MVP Decisions
- Build the MVP as a web app.
- Use real AI image editing in the MVP, not mock results.
- Use OpenRouter API for image generation.
- Use exact model slug: `google/gemini-3.1-flash-image-preview`.
- No user login for MVP.
- Store user session data and generated result references in local storage.
- Prioritize fast generation speed.
- Generate realistic results that are not too aggressive or extreme.
- Use gentle prompts that preserve the user's identity and natural facial features.
- Build a beautiful gallery experience for viewing generated results.

## Product Direction
- Focus on realistic, respectful beauty previews.
- The app should help users explore options, not pressure them to change their appearance.
- Treat uploaded face images as sensitive private data.
- Avoid medical claims. Cosmetic previews are visual simulations, not medical advice.
- Make the experience simple, clear, and friendly for non-technical users.
- After upload, generate a full visual set of 15 to 20 predefined looks automatically.
- The output should feel like a polished beauty inspiration board, not a clinical tool.

## Visual Layout Reference
- Use the uploaded makeup collage image as the main layout inspiration.
- The results page should show many generated face previews in a bold collage layout.
- Use close-up beauty photography styling with sharp facial details, especially eyes, lips, skin, brows, and face shape.
- The layout should feel editorial, premium, and mobile-first.
- Results can be arranged as stacked image tiles, split panels, or a tall scrollable collage.
- Large bold text can be used for section titles or categories, but it must not cover important facial details.
- Each generated image should have a clear label for the change shown.
- The user should be able to compare the original selfie with each generated version.

## Core Preview Ideas
- Smaller nose
- Fuller lips
- Foxy eye lift look
- Botox-style forehead smoothing
- Different skin tone
- Jawline contouring
- Cheek filler look
- Chin reshaping
- Brow lift
- Under-eye filler look
- Smile line softening
- Buccal fat removal look
- Teeth whitening
- Acne and blemish smoothing
- Hair color changes
- Makeup looks
- Eyelash extensions
- Eyebrow reshaping
- Lip color changes
- Contoured cheekbones
- Glowing skin look
- Soft glam look
- Natural no-makeup enhancement
- Anti-aging smoothing

## Commands
- **Install:** no install needed for the current no-dependency MVP
- **Dev:** `npm run dev`
- **Build:** no build step yet
- **Test:** `npm test`
- **Lint:** no lint command yet

## Do
- Read existing code before modifying anything
- Match existing patterns, naming, and style
- Handle errors gracefully - no silent failures
- Keep changes small and scoped to what was asked
- Run dev/build after changes to verify nothing broke
- Ask clarifying questions before guessing
- Prioritize user privacy, consent, and image safety
- Use plain English in user-facing copy

## Don't
- Install new dependencies without asking
- Delete or overwrite files without confirming
- Hardcode secrets, API keys, or credentials
- Rewrite working code unless explicitly asked
- Push, deploy, or force-push without permission
- Make changes outside the scope of the request
- Store uploaded face images longer than needed unless the user clearly opts in
- Present cosmetic previews as guaranteed results
- Make overly aggressive facial edits that no longer look like the uploaded person

## When Stuck
- If a task is large, break it into steps and confirm the plan first
- If you can't fix an error in 2 attempts, stop and explain the issue

## Testing
- Run existing tests after any change
- Add at least one test for new features
- Never skip or delete tests to make things pass

## Git
- Small, focused commits with descriptive messages
- Never force push

## Response Style
- always respond with clear & concise messages
- use plain English when explaining to the User
- avoid long sentences, complex words, or long paragraphs
