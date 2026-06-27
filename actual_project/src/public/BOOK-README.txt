Heal From The Root — Free PDF download placement instructions
================================================================

The LandingPage "Download Free PDF" button (R63c, Sir's directive) links to:

  /heal-from-the-root.pdf

To make the download work in production, drop the actual book PDF file at:

  public/heal-from-the-root.pdf

When `npm run build` runs, Vite copies everything under `public/` to the root
of `dist/`, so the URL `/heal-from-the-root.pdf` resolves correctly when the
app is served.

To use a different filename or external CDN, set environment variables:

  VITE_BOOK_URL=https://cdn.example.com/book.pdf
  VITE_BOOK_FILENAME=My-Book.pdf

The download anchor uses the HTML5 `download` attribute, which forces the
browser to save the file rather than opening it inline — better UX for the
"give the patient the book" path. For cross-origin URLs this requires the
remote server to send `Content-Disposition: attachment` or the browser will
fall back to inline display.

Light v1 mandate respected: PDF is served from the same origin as the app —
no third-party tracker, no analytics ping, no AI inference. Pure free file.

You can safely delete this BOOK-README.txt from public/ AFTER:
  1. Placing heal-from-the-root.pdf at public/heal-from-the-root.pdf
  2. Running npm run build
  3. Verifying the Download Free PDF button works in the built app
  4. Confirming the file saves correctly on Android Chrome

Keep this file in source control until deploy is verified.
It is only a deployment reminder and not referenced by the app code.
