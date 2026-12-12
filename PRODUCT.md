# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Two audiences, weighted equally:
- **Builders:** someone assembling flat-pack furniture, usually on the floor with parts spread out, a phone or laptop propped nearby, hands busy, glancing at the screen now and then.
- **Portfolio viewers:** recruiters and developers watching a demo video of the product. It has to read clearly on camera.

## Product Purpose
Buildy is a hands-free voice assistant for furniture assembly. The user says what they're building; Buildy finds the assembly instructions, turns them into steps, a parts list and a tools list, and talks the user through each step out loud. Success is finishing the build without touching the screen or opening a paper manual.

## Positioning
Voice first: the conversation drives the build, the screen only confirms where you are. It finds instructions from a spoken product name, so there is no manual to download or article number to type.

## Operating Context
- Used mid-task, at arm's length, often with dirty or busy hands. The screen is glanced at, not read closely.
- Voice via ElevenLabs Conversational AI; the agent calls a `find_assembly_instructions` client tool, and the backend uses Claude with web search to return `{ productName, parts[], tools[], steps[{ title, description, warning? }] }`.
- Backend runs separately (default port 3001); frontend is React + Vite + Tailwind, deployed on Vercel.

## Capabilities and Constraints
- Start/end a voice session; the agent's state is idle, connecting, listening or speaking.
- Steps can be moved through by voice or by tapping; parts can be checked off.
- The screen during a build shows the voice control and the current step first. Parts and the full step list are available on demand, not always visible.
- More features are planned next; a portfolio video will be recorded after.

## Brand Commitments
- Name is **buildy**, written in lowercase. Nothing else about the identity is fixed.

## Evidence on Hand
- No real users, testimonials or metrics. Do not invent any.
- Dev-only sample manual in `ikea-voice-assistant/frontend/src/demoManual.js` (`?demo` URL flag).

## Product Principles
1. Voice leads, the screen follows. Nothing on screen should compete with listening.
2. Readable from a metre away: one thing at a time, large and calm.
3. Show only what helps the next action; everything else is one tap away.
4. Must look finished on camera as well as work on the floor.
