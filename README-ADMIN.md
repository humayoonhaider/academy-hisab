# Acadivo — Admin Guide (sirf Humayoon ke liye)

Ye file website par nazar nahi aati. Is mein access card issue karne ka poora tareeqa hai.

## Access card system kaise kaam karta hai

1. Customer WhatsApp (0303-0925057) par message karta hai — free trial ya paid plan.
2. Paid plan ho to pehle payment lo — Pakistan mein JazzCash/Easypaisa/bank, bahir ke customer se WhatsApp par currency/method tay karke (website par koi payment gateway nahi hai, card manually issue hota hai).
3. Website par **#/admin** kholo (maslan `https://academy-hisab.pages.dev/#/admin`),
   admin password daalo, academy ka naam, customer ka WhatsApp number, plan aur
   kitne mahine ki payment mili hai — ye likh kar **"Issue Access Card"** dabao.
4. Card ban jayega (code maslan `AC-XXXXXX-XXXXXX` (purane AH- codes bhi chalte hain)). **"Send on WhatsApp"**
   dabane se customer ko tayyar message chala jayega jis mein code, plan aur
   expiry likhi hogi. Chaho to card print karke bhi de sakte ho.
5. Customer website par **"Access Card Login"** mein academy ka naam aur code
   daal kar dashboard kholta hai.
6. Card expire honay par login ruk jata hai aur customer ko renewal ka message
   milta hai. Renewal payment milne par admin se naya card bana kar bhej do.

### Plans

| Plan    | Price (global / Pakistan) | Students | Card muddat        |
|---------|---------------------------|----------|--------------------|
| Trial   | Free                      | 150      | Default 14 din, badal sakte ho |
| Starter | $9 / Rs.1,499 per month   | 150      | Admin mein jitne **din** daalo (1–3,650) |
| Growth  | $15 / Rs.2,499 per month  | 400      | Admin mein jitne **din** daalo (1–3,650) |
| School  | $24 / Rs.3,999 per month  | 1,000    | Admin mein jitne **din** daalo (1–3,650) |

Card banate waqt admin panel mein **"Card validity (days)"** mein din daalo
(7/14/30/90/180/365 ke quick buttons bhi hain, ya apni marzi ke din 1–3,650).
Neeche live preview mein expiry date aur pro-rata andazan price dikh jata hai.

Code ke andar plan, expiry date aur academy ka serial number checksum ke saath
bandha hota hai, is liye andaza laga kar code banana mumkin nahi. Ghalat ya
expire code par customer ko saaf English error milta hai (site ab global/English hai).

## Admin password

- Default password: **`Hisab@2026`**
- **Launch se pehle zaroor badlo.** File `src/lib/adminSecret.ts` kholo,
  wahan password badlo — Admin panel aur revoke API (Worker) dono yahi
  ek jagah se parhte hain. Phir GitHub push + Cloudflare deploy dobara karo.
- Password kisi customer ko mat do. Admin link (#/admin) website par kahin
  link nahi kiya gaya, lekin password hi asal hifazat hai.

## Issue kiye gaye cards ki list

Admin panel ke neeche sab issued cards ki list rehti hai (academy, plan,
expiry, customer number) — copy, WhatsApp dobara bhejna aur print wahan se ho
jata hai. **Ye list sirf usi browser mein save hai** jis se card issue kiya
tha. Apna main device/browser istemal karo, aur list ka screenshot ya note
apne paas bhi rakho.

## Sachi hadd (limitation) — customer ko bhi yehi batana hai

- Filhaal customer ka data (students, fees, attendance) **usi ke browser
  mein** save hota hai, kisi server par nahi. Is ka matlab:
  - Ek hi device/browser par data chalega. Doosre device par login karne se
    dashboard khali milega.
  - Browser data clear karne se record ja sakta hai.
  - Isi liye dashboard mein **Download Backup / Restore Backup** diya
    hai — customer ko bolo har haftay backup le kar apne paas rakhe, aur
    device badle to backup wapas daal le.
- Renewal ke liye admin list mein us academy ke card par **"Renew"**
  dabao — naya card purane serial ke saath banta hai, is liye usi device par
  customer ka purana data waisa ka waisa rehta hai. Trial se paid plan par
  janay ke liye bhi yehi Renew wala tareeqa istemal karo taake trial ka data
  zaya na ho.
- Card validation browser mein hoti hai. Aam customer code ka andaza nahi laga
  sakta, lekin jo banda website ka code parh sakta hai wo nazaryati tor par
  code bana sakta hai. Asal hifazat backend se ayegi.

## Agla step (jab customers aana shuru ho jayein)

Supabase backend lagana hai taake:
- Data cloud mein save ho, har device par wahi dashboard khule.
- Access card server par verify ho (code banana namumkin ho jaye).
- Tum ek jagah se sab academies aur un ki expiry dekh sako.

Tab tak ye access-card wala system MDCAT site ki tarah kaam karega: payment
lo, card issue karo, customer login karke apna hisab chalaye.


## Card revoke karna (band karna)

- Admin panel ki issued-cards list mein har card par **Revoke** button hai.
  Dabane se card **server par** (Cloudflare KV) band ho jata hai: customer
  login kare to "This access card has been revoked" ka message milega, aur
  agar wo pehle se dashboard mein hai to page load par khud logout ho jayega.
- Galti se band ho jaye to wahi **Unrevoke** dabao, card dobara chal jayega.
- Renewal card bhi usi serial par banta hai, is liye revoke kiya gaya serial
  renew karne se pehle Unrevoke karna hoga, warna naya card bhi band rahega.
- Local preview (apne computer par test) mein server API nahi hoti, wahan
  revoke sirf list mein mark hota hai. Asal bandish live site par hoti hai.
- Pehli deploy par Cloudflare KV namespace khud ban jana chahiye
  (wrangler.toml mein `[[kv_namespaces]] binding = "CARDS"`, bina id ke).
  Agar deploy error aye to Cloudflare dashboard > Storage & Databases > KV
  mein namespace bana kar us ki id wrangler.toml mein `id = "..."` likh do.

## Google Search Console mein register karna

SEO tayyar hai (title/description, canonical, Open Graph, FAQ + Organization
schema, robots.txt, sitemap.xml). Register karne ke liye live URL chahiye:

1. Site deploy ho jaye aur asal live link mil jaye (maslan
   `https://academy-hisab.<tumhara-subdomain>.workers.dev`).
2. `index.html` mein canonical/og:url, aur `public/robots.txt` +
   `public/sitemap.xml` mein jo `academy-hisab.pages.dev` likha hai, use
   asal live domain se badal kar dobara deploy karo.
3. [search.google.com/search-console](https://search.google.com/search-console)
   par apne Google account se login karo > **Add property** >
   **URL prefix** mein live URL daalo.
4. Verification mein **HTML tag** chuno. Google ek meta tag dega
   (`<meta name="google-site-verification" content="..." />`) — wo code
   mujhe bhej do ya `index.html` mein jahan comment likha hai
   "Google Search Console verification: yahan apna tag lagayein" wahan
   laga kar deploy karo, phir Search Console mein **Verify** dabao.
5. Verify ho jaye to left menu **Sitemaps** mein `sitemap.xml` likh kar
   **Submit** kar do.
6. Google ko index karne mein kuch din lag sakte hain. **URL Inspection**
   mein home page daal kar "Request indexing" bhi kar sakte ho.
