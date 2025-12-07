# Flow QR

Working QR app for creating branded, dynamic QR codes with Supabase storage. The dashboard flow is built and functional. The homepage and a few components are still placeholders/missing design polish.

## What is this?
- Next.js app that lets you generate QR codes for URLs, tint them, and optionally add a custom logo.
- Dynamic redirect links: the QR encodes a stable short URL, and you can change the destination later without reprinting the code.
- Saves generated images to Supabase Storage and records metadata for the signed-in user.
- Built to be lightweight; visuals are focused on the QR creator, not the landing page (homepage is intentionally minimal).

## Quick start
1. Install deps: `npm install`
2. Add `.env.local` with your Supabase keys:
   - `NEXT_PUBLIC_SUPABASE_URL=...`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY=...`
3. Run the app: `npm run dev`
4. Open `http://localhost:3000/qr` to use the QR creator (the root page is intentionally minimal).

## How to use the QR creator
- Enter the destination URL you want encoded (you can update this later; the printed QR stays the same).
- Pick a color swatch for the QR.
- (Optional) Upload or drag a logo image to embed in the QR.
- Click **Generate**; once ready, download the PNG from the dialog.

## License
This project is provided under the Unlicense. You are free to do anything with it; there are no warranties or conditions.
