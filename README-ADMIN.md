# Academy Hisab — Admin Guide (sirf Humayoon ke liye)

Ye file website par nazar nahi aati. Is mein access card issue karne ka poora tareeqa hai.

## Access card system kaise kaam karta hai

1. Customer WhatsApp (0303-0925057) par message karta hai — free trial ya paid plan.
2. Paid plan ho to pehle JazzCash/Easypaisa se payment lo.
3. Website par **#/admin** kholo (maslan `https://academy-hisab.pages.dev/#/admin`),
   admin password daalo, academy ka naam, customer ka WhatsApp number, plan aur
   kitne mahine ki payment mili hai — ye likh kar **"Access Card Banayein"** dabao.
4. Card ban jayega (code maslan `AH-XXXXXX-XXXXXX`). **"WhatsApp par Bhejein"**
   dabane se customer ko tayyar message chala jayega jis mein code, plan aur
   expiry likhi hogi. Chaho to card print karke bhi de sakte ho.
5. Customer website par **"Access Card Login"** mein academy ka naam aur code
   daal kar dashboard kholta hai.
6. Card expire honay par login ruk jata hai aur customer ko renewal ka message
   milta hai. Renewal payment milne par admin se naya card bana kar bhej do.

### Plans

| Plan    | Price         | Students | Card muddat        |
|---------|---------------|----------|--------------------|
| Trial   | Free          | 150      | 14 din             |
| Starter | Rs.1,499/mahina | 150    | Jitne mahine paid  |
| Growth  | Rs.2,499/mahina | 400    | Jitne mahine paid  |
| School  | Rs.3,999/mahina | 1,000  | Jitne mahine paid  |

Code ke andar plan, expiry date aur academy ka serial number checksum ke saath
bandha hota hai, is liye andaza laga kar code banana mumkin nahi. Ghalat ya
expire code par customer ko saaf Roman Urdu error milta hai.

## Admin password

- Default password: **`Hisab@2026`**
- **Launch se pehle zaroor badlo.** File `src/Admin.tsx` kholo, upar
  `const ADMIN_PASSWORD = 'Hisab@2026'` wali line mein apna mazboot password
  likho, phir GitHub push + Cloudflare deploy dobara karo.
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
  - Isi liye dashboard mein **Backup Download / Backup Wapas Daalein** diya
    hai — customer ko bolo har haftay backup le kar apne paas rakhe, aur
    device badle to backup wapas daal le.
- Renewal ke liye admin list mein us academy ke card par **"Renew Karein"**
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
