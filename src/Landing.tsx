import { OWNER_WHATSAPP_DISPLAY, waLink } from './lib/card'

const WA_CARD = waLink('Assalam-o-Alaikum, mujhe Academy Hisab ka access card chahiye. Meri academy ka naam: ')
const WA_TRIAL = waLink('Assalam-o-Alaikum, mujhe Academy Hisab ka 14 din free trial access card chahiye. Meri academy ka naam: ')

/**
 * AdSense: approval ke baad yahan asal ad unit (<ins class="adsbygoogle">)
 * lagega. Approval se pehle khali ad jagahain visitor ko nahi dikhayi jatin.
 */
function AdSlot() {
  return null
}

const features = [
  { title: 'Fees aur Bakaya', text: 'Har student ki monthly fees, partial payment aur purana bakaya auto hisab. Mahina khatam honay par list tayyar: kis ne diya, kis ne nahi.' },
  { title: 'Printable Fee Voucher', text: 'Ek click mein fee voucher print. Parents ko saaf slip, aap ko saaf record.' },
  { title: 'Attendance', text: 'Class/batch wise hazri seconds mein. Aaj ke absent students ki list foran.' },
  { title: 'Student Record', text: 'Naam, class/batch, guardian number aur monthly fees — sab search ke saath ek jagah.' },
  { title: 'Access Card Login', text: 'Payment ke baad aap ko access card code milta hai. Wahi code daal kar login karein — username password ki jhanjhat nahi.' },
  { title: 'Mobile par bhi', text: 'Web software hai, mobile, tablet ya computer ke browser mein chalta hai. Kuch install nahi karna.' },
]

const plans = [
  { name: 'Starter', price: 'Rs.1,499', pop: false, items: ['150 students tak', 'Fees, bakaya, voucher', 'Attendance', 'WhatsApp support'] },
  { name: 'Growth', price: 'Rs.2,499', pop: true, items: ['400 students tak', 'Starter ki sab cheezein', 'Dashboard summary', 'Data import mein madad'] },
  { name: 'School', price: 'Rs.3,999', pop: false, items: ['1,000 students tak', 'Growth ki sab cheezein', 'Priority support'] },
]

const faqs = [
  { q: 'Access card kya hai, login kaise hoga?', a: 'Payment (ya free trial) ke baad hum aap ko ek access card code dete hain, maslan AH-XXXXXX-XXXXXX. Is website par "Access Card Login" dabayein, apni academy ka naam aur code likhein, dashboard khul jayega. Code aap ke plan aur expiry ke saath bandha hota hai.' },
  { q: 'Kya ye mere mobile par chalega?', a: 'Haan, ye web software hai — mobile, tablet ya computer, browser mein chalta hai. Kuch install nahi karna.' },
  { q: 'Payment kaise karni hai?', a: 'JazzCash, Easypaisa ya bank transfer. Payment milte hi hum WhatsApp par aap ka access card bhej dete hain. Card ki expiry khatam honay par renew karne se naya card mil jata hai, data waisa ka waisa rehta hai.' },
  { q: 'Mera purana data (register/Excel) kaise ayega?', a: 'Shuru mein students ek ek karke add karne hote hain, ya demo data se pehle software samajh lein. Zyada students hon to WhatsApp par pooch lein, madad kar denge.' },
  { q: 'Agar pasand na aye?', a: '14 din ka free trial access card hai, koi card/payment nahi manga jata. Pasand na aye to bas ruk jayein, koi charge nahi.' },
]

export default function Landing() {
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-10 bg-brand-600 text-white shadow">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <a href="#home" className="text-xl font-extrabold">Academy Hisab</a>
          <nav className="hidden gap-6 text-sm font-medium md:flex">
            <a href="#features" className="hover:underline">Features</a>
            <a href="#pricing" className="hover:underline">Price</a>
            <a href="#faq" className="hover:underline">Sawal Jawab</a>
            <a href="#contact" className="hover:underline">Rabta</a>
          </nav>
          <div className="flex flex-wrap gap-2">
            <a href="#/login" className="rounded-lg bg-white px-4 py-2 font-bold text-brand-700">Access Card Login</a>
            <a href={WA_CARD} target="_blank" rel="noopener" className="rounded-lg bg-wa px-4 py-2 font-bold text-brand-900">WhatsApp par Access Card Lein</a>
          </div>
        </div>
      </header>

      <main id="home" className="mx-auto max-w-6xl px-4">
        <section className="py-14 text-center md:py-20">
          <h1 className="mx-auto max-w-3xl text-3xl font-extrabold leading-tight md:text-5xl">
            Academy ki fees, attendance aur bakaya — ek hi dashboard mein
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg text-slate-600">
            Register, copy aur Excel ki jhanjhat khatam. Tuition centre, coaching academy aur chhoti school ke liye asaan software: kis ne fees di, kis ka kitna bakaya hai, aaj kaun absent hai — sab ek nazar mein.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <a href={WA_TRIAL} target="_blank" rel="noopener" className="rounded-xl bg-wa px-6 py-3 font-bold text-brand-900 shadow">14 Din Free Trial Card Lein</a>
            <a href="#/login" className="rounded-xl border-2 border-brand-600 bg-white px-6 py-3 font-bold text-brand-600">Access Card se Login Karein</a>
          </div>
          <p className="mt-4 text-sm text-slate-500">Payment JazzCash / Easypaisa se · Payment ke baad access card WhatsApp par mil jata hai · Kuch install nahi karna</p>
        </section>

        <section className="mx-auto max-w-3xl rounded-2xl border border-brand-100 bg-white p-6 shadow-sm">
          <h2 className="text-center text-xl font-bold">Access card kaise kaam karta hai?</h2>
          <ol className="mt-4 space-y-3 text-slate-700">
            <li><strong>1.</strong> WhatsApp ({OWNER_WHATSAPP_DISPLAY}) par message karein — free trial ya paid plan chunein.</li>
            <li><strong>2.</strong> Paid plan ho to JazzCash/Easypaisa se payment karein. Hum aap ki academy ke naam ka access card bana kar WhatsApp par bhej denge.</li>
            <li><strong>3.</strong> Isi website par <a href="#/login" className="font-bold text-brand-600 underline">Access Card Login</a> mein academy ka naam aur card code likhein — aap ka dashboard khul jayega.</li>
          </ol>
        </section>

        <AdSlot />

        <section id="features" className="py-10">
          <h2 className="text-center text-2xl font-bold md:text-3xl">Roz ka masla, roz ka hal</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((f) => (
              <article key={f.title} className="rounded-2xl border border-brand-100 bg-white p-6 shadow-sm">
                <h3 className="font-bold text-brand-600">{f.title}</h3>
                <p className="mt-2 text-slate-600">{f.text}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="pricing" className="py-10">
          <h2 className="text-center text-2xl font-bold md:text-3xl">Price — saaf aur simple</h2>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {plans.map((p) => (
              <article key={p.name} className={`relative rounded-2xl bg-white p-6 shadow-sm ${p.pop ? 'border-2 border-brand-600' : 'border border-brand-100'}`}>
                {p.pop && <span className="absolute -top-3 left-5 rounded-full bg-brand-600 px-3 py-1 text-xs font-bold text-white">Zyada tar academies</span>}
                <h3 className="font-bold text-brand-600">{p.name}</h3>
                <p className="mt-2 text-3xl font-extrabold">{p.price}<span className="text-base font-normal text-slate-500">/month</span></p>
                <ul className="mt-4 space-y-2 text-slate-700">
                  {p.items.map((i) => <li key={i}>✓ {i}</li>)}
                </ul>
                <a
                  href={waLink(`Assalam-o-Alaikum, mujhe Academy Hisab ka ${p.name} plan (${p.price}/month) chahiye. Access card bana dein. Meri academy ka naam: `)}
                  target="_blank"
                  rel="noopener"
                  className="mt-6 block rounded-lg bg-brand-600 px-4 py-2 text-center font-bold text-white"
                >
                  WhatsApp par Access Card Lein
                </a>
              </article>
            ))}
          </div>
          <p className="mt-4 text-center text-sm text-slate-500">Pehle 14 din free trial card — pasand aye to payment karke paid card lein, warna koi paisa nahi. Saal bhar ki payment par 2 mahine free.</p>
        </section>

        <AdSlot />

        <section id="faq" className="py-10">
          <h2 className="text-center text-2xl font-bold md:text-3xl">Aksar sawal</h2>
          <div className="mx-auto mt-8 max-w-3xl space-y-3">
            {faqs.map((f) => (
              <details key={f.q} className="rounded-xl border border-brand-100 bg-white p-4">
                <summary className="cursor-pointer font-bold">{f.q}</summary>
                <p className="mt-2 text-slate-600">{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        <section id="guide" className="py-10">
          <h2 className="text-center text-2xl font-bold md:text-3xl">Academy fees ka hisab asaan kaise rakhein?</h2>
          <div className="mx-auto mt-8 max-w-3xl space-y-4 leading-relaxed text-slate-700">
            <p>Zyada tar academies mein fees ka masla software ka nahi, record ka hota hai: ek register mein admission, doosri copy mein fees, aur bakaya sirf yaad par. Mahina khatam hota hai to pata nahi chalta kis student ne kitna diya aur kis ka kitna reh gaya.</p>
            <p><strong>1. Har student ka ek record rakhein.</strong> Naam, class/batch, guardian ka number aur monthly fees ek jagah ho. Jab fees aye to usi record mein entry ho, alag copy mein nahi.</p>
            <p><strong>2. Partial payment alag likhein.</strong> Agar student aadhi fees de to baaki rakam bakaya mein khud jud jani chahiye. Yehi woh jagah hai jahan register sab se zyada ghalti karta hai.</p>
            <p><strong>3. Har mahine voucher dein.</strong> Parent ko saaf slip mile to behes khatam ho jati hai — kitni fees thi, kitni di, kitni baaki hai, sab likha hota hai.</p>
            <p><strong>4. Mahina khatam honay par bakaya list nikalein.</strong> Ek list: kis ne diya, kis ne nahi, kis ka purana bakaya hai. Phir sirf unhi parents ko yaad dilana parta hai jin ka asal mein baaki hai.</p>
            <p>Academy Hisab yehi chaar kaam khud kar deta hai — fees, bakaya, voucher aur attendance ek dashboard mein, taake aap ka waqt parhai par lage, hisab par nahi.</p>
          </div>
        </section>

        <section id="privacy" className="py-10">
          <h2 className="text-center text-2xl font-bold md:text-3xl">Privacy Policy</h2>
          <div className="mx-auto mt-8 max-w-3xl space-y-4 leading-relaxed text-slate-700">
            <p>Academy Hisab academy, tuition centre aur school ke liye fee, attendance aur student record ka software hai. Ye policy batati hai ke hum kya maloomat lete hain aur kyun.</p>
            <p><strong>Hum kya lete hain:</strong> Sirf woh maloomat jo aap khud dete hain — academy ka naam, rabta number, aur woh student/fees record jo aap software mein daalte hain. Trial ya access card ke liye WhatsApp par rabta karne se aap ka number hamare paas aata hai.</p>
            <p><strong>Aap ka data kahan rehta hai:</strong> Filhaal aap ka student/fees record aap ke apne browser mein save hota hai. Isi liye dashboard mein backup download karne ki sahulat di gayi hai — waqtan fawaqtan backup zaroor lein. Cloud sync anay par ye policy update kar di jayegi.</p>
            <p><strong>Istamal:</strong> Aap ka data sirf aap ki academy ka hisab chalane, support dene aur access card active rakhne ke liye istamal hota hai. Hum aap ka data kisi ko bechte nahi aur kisi teesri party ko marketing ke liye nahi dete.</p>
            <p><strong>Ads aur cookies:</strong> Is website par Google AdSense ke ads aa sakte hain. Google aur us ke partners cookies istamal karke aap ki pichli visits ki bunyad par ads dikha sakte hain. Aap Google Ads Settings se personalized ads band kar sakte hain.</p>
            <p><strong>Aap ka haq:</strong> Aap kabhi bhi WhatsApp ({OWNER_WHATSAPP_DISPLAY}) par keh kar apna data dekhne, durust karne ya delete karne ki darkhwast kar sakte hain.</p>
          </div>
        </section>

        <section id="terms" className="py-10">
          <h2 className="text-center text-2xl font-bold md:text-3xl">Terms of Service</h2>
          <div className="mx-auto mt-8 max-w-3xl space-y-4 leading-relaxed text-slate-700">
            <p>Academy Hisab istemal karne ka matlab hai aap in sharaait se ittefaq karte hain. Service Muhammad Humayoon, Mardan, KPK, Pakistan ki taraf se di jati hai.</p>
            <p><strong>Trial, access card aur payment:</strong> Pehle 14 din free trial access card hai. Us ke baad muntakhib plan ki monthly payment JazzCash, Easypaisa ya bank transfer se hogi, jis ke badle aap ko us muddat ka access card milega. Card expire honay par login ruk jata hai; renew karne par naya card mil jata hai.</p>
            <p><strong>Aap ki zimmedari:</strong> Apne access card code ki hifazat aur software mein daale gaye record ki durustagi aap ki zimmedari hai. Code kisi aur academy ko dena mana hai. Ghalat ya ghair qanooni maqsad ke liye service istemal nahi ki ja sakti.</p>
            <p><strong>Data aur backup:</strong> Filhaal record aap ke browser mein save hota hai. Browser data clear karne ya device badalne se record ja sakta hai, is liye dashboard se backup download karke apne paas rakhein.</p>
            <p><strong>Service ki hadd:</strong> Hum service ko behtar aur dastiyab rakhne ki poori koshish karte hain, lekin internet ya teesri party ki kharabi se honay wali rukawat ki zimmedari nahi le sakte.</p>
            <p><strong>Rabta:</strong> Koi sawal ho to WhatsApp {OWNER_WHATSAPP_DISPLAY} par message karein.</p>
          </div>
        </section>

        <section id="contact" className="py-12 text-center">
          <h2 className="text-2xl font-bold md:text-3xl">Aaj hi free trial card lein</h2>
          <p className="mx-auto mt-3 max-w-xl text-slate-600">WhatsApp par message karein, hum aap ki academy ka trial access card bana kar bhej denge.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <a href={WA_TRIAL} target="_blank" rel="noopener" className="rounded-xl bg-wa px-6 py-3 font-bold text-brand-900 shadow">WhatsApp: {OWNER_WHATSAPP_DISPLAY}</a>
            <a href="#/login" className="rounded-xl border-2 border-brand-600 bg-white px-6 py-3 font-bold text-brand-600">Access Card Login</a>
          </div>
        </section>
      </main>

      <footer className="bg-brand-900 py-8 text-center text-brand-100">
        <p className="font-bold">Academy Hisab</p>
        <p className="mt-1 text-sm">Muhammad Humayoon, Mardan, KPK, Pakistan</p>
        <p className="text-sm">Academy, tuition centre aur school management software</p>
        <p className="mt-3 space-x-4 text-sm">
          <a href="#/login" className="hover:underline">Access Card Login</a>
          <a href="#guide" className="hover:underline">Guide</a>
          <a href="#privacy" className="hover:underline">Privacy Policy</a>
          <a href="#terms" className="hover:underline">Terms</a>
          <a href="#contact" className="hover:underline">Rabta</a>
        </p>
      </footer>
    </div>
  )
}
