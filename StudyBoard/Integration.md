# StudyBoard brand integration prompt

Implement the approved Sticky identity across the StudyBoard marketing website and application. Start by inspecting the attached StudyBoard folder, project instructions, frontend and native targets, existing brand components, theme handling, metadata, manifests and build scripts. Follow the existing framework conventions. Make the changes and test them. Keep the original app name, routes, authentication, room creation and joining, voice, canvas, storage and collaboration logic intact. Limit changes to branding. Do not publish.

## Use these supplied assets

- On light surfaces use logos/studyboard-light.svg with navy lettering. On dark surfaces use logos/studyboard-dark.svg with white lettering. Choose based on the actual surface, including the always-dark footer. Use the matching PNG only when SVG is unsupported.
- Use logos/sticky.svg for compact areas, avatars belonging to the product and favicons. Use logos/sticky-white.svg or sticky-ink.svg for single-colour placements. Wordmark-only files are available when the mascot is already adjacent.
- Keep the approved tilt, eyes, yellow fold and letter outlines. No CSS recolouring, extra border, clipping, stretching, text recreation or additional rotation. Colours are blue #064BF5, fold #FFC414, ink #0C1128 and launcher background #FFF9EF. Keep existing UI colours elsewhere.

## Website and in-room UI

Create one reusable brand component supporting full or icon mode, light or dark surface, height and accessible label. Use intrinsic dimensions and width auto. Reserve space before loading. Start at 36–40px tall in desktop navigation, 30–32px on mobile and 36px in the footer. Use only the mascot at 28–32px in the room toolbar and collapsed navigation. Keep at least 8px clear space and 44px touch targets. Preserve existing link destinations and unsaved-work guards. If room exit was never a logo action, do not introduce it.

Update existing headers, footer, sign-in and guest screens, create/join dialogs, loading and reconnecting states, onboarding, empty states and error pages where branding already appears. Keep the in-room canvas clear. Do not add a watermark, duplicate the name or replace participant avatars. Label a linked logo "StudyBoard home" when it leads home. Use empty alt text for decorative duplicates. Keep the logo static.

## Browser, PWA and native targets

Copy only required files into the correct public or asset directories. Resolve URLs against the existing base path. Register logos/sticky.svg as the scalable favicon, icons/favicon.ico as fallback and icons/apple-touch-icon.png as the 180px Apple icon. Update framework-generated icons too if they override these. Remove stale competing declarations. Preserve existing manifest id, scope, start URL and display mode. For installed web apps register sticky-192.png and sticky-512.png with purpose "any" and maskable-192.png and maskable-512.png with purpose "maskable". Refresh asset cache versions using existing service worker conventions. Do not clear user data.

If native projects exist, use icons/app-icon.png as the opaque 1024px iOS source and regenerate the required asset catalog using existing tooling. For Android adaptive icons, centre the transparent sticky-1024.png inside the safe zone on a #FFF9EF background, with the entire mascot inside the central 66dp circle on a 108dp canvas. Use platform tooling for legacy sizes and inspect circular and rounded masks. For existing desktop targets regenerate launcher icons in the platform's required format. Do not create new native projects. Preserve package identifiers and signing settings.

## Verification

Search for stale logo references and check all actual routes, including deep links. Test light and dark surfaces at 360, 768 and 1440px. Verify no layout shifts, missing assets, distorted images or duplicate accessible names. Inspect the browser tab, installed app icon previews and toolbar. Test creating and joining a room. Run the available lint, tests and production builds. Report changed files, screenshots where possible, test results and anything that could not be verified. Do not claim device testing unless performed.
