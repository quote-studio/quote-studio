# Quote Studio — Line-by-Line Pseudocode & Architecture Specification

## 1. System & Theme Initialization
1. DEFINE CSS design tokens in `globals.css` using `@media (prefers-color-scheme: light)` and `@media (prefers-color-scheme: dark)`:
   - Light mode: studio background `#F4F4F5`, panel surface `#FFFFFF`, border `#E4E4E7`, primary text `#09090B`, muted text `#71717A`, accent `#18181B`.
   - Dark mode: studio background `#09090B`, panel surface `#111114`, border `#27272A`, primary text `#FAFAFA`, muted text `#A1A1AA`, accent `#FAFAFA`.
2. LOAD curated quote fonts via `next/font/google` in `app/layout.tsx` (e.g., Playfair Display, Lora, Merriweather, Cormorant Garamond, Libre Baskerville, DM Serif Display, Inter, Space Grotesk) and expose CSS variables + clean font-family names.
3. RENDER the root page `/` directly as the Quote Studio workspace — zero landing hero, marketing banners, or extra pages.

## 2. State Model (`useQuoteEditor`)
4. INITIALIZE `quoteState`:
   - `quoteText`: string (default sample quote or empty with placeholder)
   - `authorText`: string (optional, default empty)
   - `fontId`: string (default `"playfair"`)
   - `textSizeMode`: `"auto" | "custom"` (default `"auto"`)
   - `customFontSize`: number (default `64`, range `24`–`140`)
   - `textColorMode`: `"auto" | "custom"` (default `"auto"`)
   - `customTextColor`: hex string (default `"#FFFFFF"`)
   - `textAlign`: `"center" | "left"` (default `"center"`)
   - `deviceMode`: `"desktop" | "mobile"` (default `"desktop"`, where desktop = 16:9 `1920x1080`, mobile = 9:16 `1080x1920`)
   - `backgroundMode`: `"solid" | "gradient" | "image"` (default `"gradient"`)
   - `solidColor`: hex string (16M color space `#000000`–`#FFFFFF`)
   - `gradientConfig`: `{ startColor, endColor, style: "linear-135" | "linear-90" | "linear-180" | "linear-45" | "radial" }`
   - `uploadedImage`: `{ dataUrl, width, height, fileName, detectedOrientation } | null`
   - `exportFormat`: `"png" | "webp" | "svg"` (default `"png"`)
   - `actionState`: `"generate" | "ready_to_download"` (default `"generate"`)
   - `generatedBlobUrl`: string | null
5. WHENEVER any property of `quoteState` (other than `actionState` or `generatedBlobUrl`) changes:
   - REVOKE any previous `generatedBlobUrl` to prevent memory leaks.
   - SET `actionState = "generate"` so the primary button resets to **Generate**.

## 3. Responsive Workspace Layout
6. RENDER main viewport container (`h-dvh w-screen overflow-hidden flex flex-col lg:flex-row`):
   - IF viewport >= `1024px` (`lg`):
     - RENDER Left Sidebar (`w-[380px] border-r`) containing all editor sections + Generate/Download footer.
     - RENDER Center Stage (`flex-1`) containing Device Switcher at top + Live Preview SVG in center.
   - ELSE (tablet & mobile `< 1024px`):
     - RENDER Center Stage (`flex-1`) at the top with Device Switcher + Live Preview SVG.
     - RENDER Bottom Navigation Bar (`Text`, `Font & Size`, `Background`, `Export`) + collapsible bottom sheet drawer displaying the active control group.

## 4. Left Panel / Mobile Bottom Sheet Controls
7. **Quote & Author Section**:
   - RENDER textarea for `quoteText` (auto-trimmed check, preserves manual line breaks).
   - RENDER optional text input for `authorText` (prefixed automatically with `— ` on the canvas when non-empty).
8. **Typography & Size Section**:
   - RENDER famous quote font dropdown (`<select>` / custom accessible listbox) showing each font in its own typeface.
   - RENDER Text Size segmented toggle: `Auto` (default) vs `Custom`.
   - IF `textSizeMode === "auto"`:
     - COMPUTE optimal font size dynamically from `quoteText.length`, line count, `authorText`, and `deviceMode` (`desktop` vs `mobile`).
   - ELSE:
     - SHOW range slider + numeric readout (`24px`–`140px`).
   - RENDER Text Color toggle (`Auto Contrast` vs `Custom 16M Picker`) and Alignment (`Center` / `Left`).
9. **Background Section** (`Solid` | `Gradient` | `Image` tabs):
   - IF `uploadedImage !== null`:
     - DISABLE/MUTE Solid & Gradient application on canvas (show clear notice: "Uploaded image overrides color & gradient" with a `Remove Image` button).
   - **Solid Color Tab**:
     - RENDER curated industry-standard color swatches.
     - RENDER native 16M color picker (`<input type="color">`) + hex input (`#RRGGBB`).
   - **Gradient Tab**:
     - RENDER curated gradient preset swatches.
     - RENDER two 16M color pickers (`Color 1`, `Color 2`) for custom gradient stops.
     - RENDER Gradient Style selector (`Diagonal 135°`, `Diagonal 45°`, `Horizontal 90°`, `Vertical 180°`, `Radial`).
   - **Image Upload Tab**:
     - RENDER file dropzone / file input accepting `image/png, image/jpeg, image/webp, image/svg+xml`.
     - ON image file selected:
       - READ file locally in browser via `FileReader` -> `dataUrl` (100% frontend, no server upload).
       - LOAD into `Image()` to detect `naturalWidth` and `naturalHeight`.
       - DETERMINE `detectedOrientation = naturalWidth >= naturalHeight ? "desktop" : "mobile"`.
       - AUTOMATICALLY switch `deviceMode` to `detectedOrientation` (while still letting the user override Desktop/Mobile in the top switcher).
       - SET `backgroundMode = "image"`.
10. **Generate / Download Button**:
    - IF `actionState === "generate"`:
      - SHOW primary button labeled **"Generate"**.
      - ON click:
        - SERIALIZE the current SVG composition (including vector text `<text>/<tspan>`, gradient/solid `<defs>`, or embedded `uploadedImage` centered/covered cleanly).
        - IF `exportFormat === "svg"`: create SVG `Blob` (100% vector text).
        - ELSE (`"png"` or `"webp"`): await `document.fonts.ready`, rasterize SVG onto offscreen `<canvas>` at full output dimensions (`1920x1080`, `1080x1920`, or image dimensions), encode to `image/png` or `image/webp` `Blob`.
        - STORE `generatedBlobUrl` and SET `actionState = "ready_to_download"`.
    - IF `actionState === "ready_to_download"`:
      - SHOW primary button labeled **"Download"** (with format badge e.g. `PNG` / `WebP` / `SVG`).
      - ON click:
        - TRIGGER browser file download (`quote-desktop.png` / `quote-mobile.webp` / `quote.svg`).

## 5. Center Preview & Device Switcher
11. AT top of center area, RENDER `DeviceSwitcher`:
    - Segmented buttons: **Desktop (16:9)** and **Mobile (9:16)**, plus live output dimension pill (e.g., `1920 × 1080` or `1080 × 1920`, or detected image dimensions).
    - Switching updates `deviceMode`, which immediately updates:
      1. Preview frame aspect ratio (`16/9` vs `9/16`)
      2. Auto text sizing & line wrapping width
      3. Text center placement
      4. Final downloadable image dimensions
12. IN center of stage, RENDER `QuoteSvgCanvas`:
    - USE pure `<svg viewBox="0 0 W H">` so every glyph is crisp vector at any preview scale.
    - LAYER 1 (Background):
      - IF `uploadedImage !== null`: render `<image href={dataUrl} preserveAspectRatio="xMidYMid slice" width={W} height={H} />` + optional subtle contrast scrim if auto-contrast needs it (or clean direct image).
      - ELSE IF `backgroundMode === "gradient"`: render `<rect>` filled by `<linearGradient>` or `<radialGradient>`.
      - ELSE: render `<rect>` filled by `solidColor`.
    - LAYER 2 (Vector Typography):
      - COMPUTE wrapped lines via `wrapQuoteText(quoteText, maxLineWidth, fontSize, fontFamily)`.
      - COMPUTE vertical centering offset for `(quoteLines + optional authorLine)`.
      - RENDER `<text>` + `<tspan>` elements centered horizontally (`x = W / 2`) and vertically (`y = centerY`), never pixelated.
