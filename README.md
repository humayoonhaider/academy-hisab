# Academy Hisab

Academy, tuition centre aur chhoti school ke liye fees, bakaya, attendance, exams aur printable fee voucher software — Pakistan.

- Pricing: Starter Rs.1,499/month (150 students), Growth Rs.2,499/month (400), School Rs.3,999/month (1,000)
- 14 din free trial, card nahi chahiye
- Live demo: https://mis-for-school.vercel.app
- WhatsApp: 0303-0925057

## Run

```bash
npm install
npm run dev
npm run build
```

Vite + React + TypeScript + Tailwind CSS.

## Deploy notes

- Cloudflare Pages: build command `npm run build`, output `dist` (`wrangler.toml` tayyar hai)
- Deploy ke baad `index.html` canonical, `public/sitemap.xml` aur `public/robots.txt` mein asal domain update karein (abhi `academy-hisab.pages.dev` farz kiya gaya hai)
- Google Search Console mein site add karke `sitemap.xml` submit karein, phir home page ki indexing request karein
- AdSense: site par Privacy Policy, Terms, Rabta aur guide content mojood hai. Deploy ke baad AdSense mein site add karke review ke liye bhejein; approval ke baad `src/App.tsx` ke `AdSlot` ko asal ad unit se badlein (abhi koi fake ad code nahi, khali jagah visitor ko nahi dikhti)

Muhammad Humayoon, Mardan, KPK, Pakistan.
