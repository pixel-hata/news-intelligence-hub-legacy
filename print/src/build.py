"""Генерує HTML макетів візиток і листівок Pixel Hata (рендер у PDF/PNG — render.js)."""
import os
SRC = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(SRC, '..', '..'))
rel = lambda p: os.path.relpath(os.path.join(ROOT, p), SRC)
MARK = rel('logos/hata-orbit/mark-hata-orbit-1024.png')
SITE = 'pixel-hata.github.io/news-intelligence-hub-legacy'
TG, IG = '@pixelhata', '@pixel.hata'

I_TG = '<svg class="ico" viewBox="0 0 24 24" fill="currentColor"><path d="M21.9 4.6 18.7 19.7c-.2 1-.9 1.3-1.8.8l-4.8-3.6-2.3 2.2c-.3.3-.5.5-1 .5l.4-4.9 8.9-8c.4-.3-.1-.5-.6-.2l-11 6.9-4.7-1.5c-1-.3-1-1 .2-1.5L20.6 3.4c.8-.3 1.6.2 1.3 1.2z"/></svg>'
I_IG = '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.4" cy="6.6" r="1" fill="currentColor"/></svg>'
I_WEB = '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.8 3 2.8 15 0 18M12 3c-2.8 3-2.8 15 0 18"/></svg>'
WM = '<span class="wm"><i>&lt;</i>pixel <b>hata</b><i>&gt;</i></span>'

def page(title, body, extra_css=''):
    return f'''<!doctype html><html lang="uk"><head><meta charset="utf-8"><title>{title}</title>
<link rel="stylesheet" href="print.css"><style>{extra_css}</style></head><body>{body}</body></html>'''

def contacts(color='inherit', size='2.55mm', gap='1.6mm'):
    return (f'<div style="display:grid;gap:{gap};font:600 {size}/1.2 var(--body);color:{color}">'
            f'<div class="row">{I_TG}<span>{TG}</span></div><div class="row">{I_IG}<span>{IG}</span></div></div>')

# ---------------- ВІЗИТКИ ----------------
cards = {}
# A — темна з орбітами
cards['card-A-dark'] = page('Візитка A — темна', f'''
<section class="page card dark grid"><div class="safe" style="display:grid;grid-template-columns:22mm 1fr;align-items:center;gap:3mm">
  <img src="{MARK}" style="width:22mm;filter:drop-shadow(0 1.2mm 2.5mm rgba(0,0,0,.6))">
  <div style="display:grid;gap:2.2mm"><div style="font-size:6.2mm">{WM}</div>
  <div style="font:600 2.35mm/1.35 var(--body);color:var(--muted)">сайти · магазини · CRM<br>Telegram-боти · застосунки · AI</div></div>
</div></section>
<section class="page card" style="background:#0E0F18"><div class="safe" style="display:grid;grid-template-columns:1fr 19mm;gap:4mm;align-items:center">
  <div style="display:grid;gap:3mm"><div class="k" style="font-size:1.9mm;color:var(--coral-l)">студія розробки</div>{contacts()}</div>
  <div style="display:grid;gap:1.2mm;justify-items:center"><div class="qr" style="width:19mm;height:19mm"><img src="qr-dark.png"></div>
  <div style="font:700 1.7mm var(--body);color:var(--muted);text-align:center">порахуй ціну<br>за 2 хвилини</div></div>
</div><div style="position:absolute;left:0;right:0;bottom:0;height:1.2mm;background:linear-gradient(90deg,var(--blue),var(--pink),var(--coral))"></div></section>''')

# B — градієнтна
cards['card-B-gradient'] = page('Візитка B — градієнт', f'''
<section class="page card gradient"><div class="safe" style="display:grid;place-items:center;text-align:center;gap:1.5mm">
  <img src="{MARK}" style="width:17mm;filter:drop-shadow(0 1mm 2mm rgba(0,0,0,.35))">
  <div style="font-size:6.6mm">{WM}</div>
  <div style="font:700 2.1mm var(--body);letter-spacing:.14em;text-transform:uppercase;opacity:.9">digital studio</div>
</div></section>
<section class="page card light"><div class="safe" style="display:grid;grid-template-columns:1fr 18mm;gap:4mm;align-items:center">
  <div style="display:grid;gap:2.6mm"><div style="font-size:4.4mm">{WM}</div>
  <div style="font:600 2.15mm/1.35 var(--body);color:#555A72">Сайти, CRM, боти й застосунки під ключ</div>{contacts('#141726','2.4mm','1.3mm')}</div>
  <div style="display:grid;gap:1mm;justify-items:center"><div class="qr" style="width:18mm;height:18mm;border:.3mm solid #E3E5EF"><img src="qr-ink.png"></div>
  <div style="font:700 1.6mm var(--body);color:#555A72;text-align:center">наш сайт</div></div>
</div><div style="position:absolute;left:0;top:0;bottom:0;width:1.6mm;background:linear-gradient(180deg,var(--blue),var(--pink))"></div></section>''')

# C — «код»
code_css = '.code{font:500 2.35mm/1.55 var(--mono);color:#C9CCDC}.code .c{color:#6B7090}.code .s{color:var(--gold)}.code .k2{color:var(--blue-l)}.code .p{color:var(--coral-l)}'
cards['card-C-code'] = page('Візитка C — код', f'''
<section class="page card dark"><div class="safe" style="display:grid;align-content:space-between">
  <div class="row" style="gap:2.4mm"><img src="{MARK}" style="width:11mm"><div style="font-size:5mm">{WM}</div></div>
  <div class="code"><span class="k2">const</span> studio = <span class="p">{{</span><br>
  &nbsp;&nbsp;make: <span class="s">"сайти, CRM, боти, AI"</span>,<br>
  &nbsp;&nbsp;team: <span class="s">"Анастасія + Дмитро"</span><br><span class="p">}}</span>;</div>
</div></section>
<section class="page card dark"><div class="safe" style="display:grid;grid-template-columns:1fr 18mm;gap:3mm;align-items:center">
  <div class="code" style="font-size:2.3mm"><span class="c">// звʼязатися</span><br>
  telegram: <span class="s">"{TG}"</span>,<br>instagram: <span class="s">"{IG}"</span>,<br>
  <span class="c">// QR → сайт, порахуй ціну</span></div>
  <div class="qr" style="width:18mm;height:18mm"><img src="qr-dark.png"></div>
</div></section>''', code_css)

# ---------------- ЛИСТІВКИ A5 ----------------
fly = {}
PRICES = [('Лендінг', '60', '120'), ('Сайт компанії', '100', '200'), ('Інтернет-магазин', '150', '300'), ('CRM-система', '400', '800'), ('Telegram-бот', '40', '80'), ('Мобільний застосунок', '400', '800')]
rows = ''.join(f'<div style="display:flex;justify-content:space-between;align-items:baseline;padding:1.6mm 0;border-bottom:.25mm solid rgba(255,255,255,.12)"><span style="font:600 3.8mm var(--body)">{n}</span>'
               f'<span style="font:700 4.4mm var(--display);color:var(--coral-l)">від ${p} <s style="font:600 3mm var(--body);color:var(--dim)">${o}</s></span></div>' for n, p, o in PRICES)
fly['flyer-1-promo'] = page('Листівка 1 — акція −50%', f'''
<section class="page a5 dark grid">
  <img src="{rel('images-3d/hero-blob.png')}" style="position:absolute;right:-14mm;top:8mm;width:92mm;opacity:.95">
  <div class="safe" style="display:grid;grid-template-rows:auto auto 1fr auto;gap:5mm">
    <div class="row" style="gap:3mm"><img src="{MARK}" style="width:14mm"><div style="font-size:6.5mm">{WM}</div></div>
    <div style="margin-top:6mm;display:grid;gap:1.5mm">
      <div style="font:800 30mm/.85 var(--display);letter-spacing:-.06em;background:linear-gradient(90deg,var(--gold),var(--pink));-webkit-background-clip:text;background-clip:text;color:transparent">−50%</div>
      <div style="font:700 7mm/1.12 var(--display);letter-spacing:-.03em;max-width:95mm">на будь-який проєкт<br>і готові роботи</div>
      <div style="font:600 4mm var(--body);color:var(--muted)">до 31 липня</div></div>
    <div style="align-self:start">{rows}</div>
    <div style="display:grid;gap:4mm">
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:5mm;text-align:center">
        <div style="display:grid;gap:1.6mm;justify-items:center"><div class="qr" style="width:28mm;height:28mm;border-radius:3mm;padding:1.6mm"><img src="qr-dark.png"></div>
          <div style="font:700 3.1mm/1.25 var(--body)">Сайт<br><span style="font-weight:600;color:var(--muted)">порахуй ціну за 2 хв</span></div></div>
        <div style="display:grid;gap:1.6mm;justify-items:center"><div class="qr" style="width:28mm;height:28mm;border-radius:3mm;padding:1.6mm"><img src="qr-insta.png"></div>
          <div style="font:700 3.1mm/1.25 var(--body)">Instagram<br><span style="font-weight:600;color:var(--muted)">{IG}</span></div></div>
        <div style="display:grid;gap:1.6mm;justify-items:center"><div class="qr" style="width:28mm;height:28mm;border-radius:3mm;padding:1.6mm"><img src="qr-tg.png"></div>
          <div style="font:700 3.1mm/1.25 var(--body)">Telegram<br><span style="font-weight:600;color:var(--muted)">{TG}</span></div></div>
      </div>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:3mm;padding-top:3.4mm;border-top:.25mm solid rgba(255,255,255,.16)">
        <div><div style="font:600 2.8mm var(--body);color:var(--muted)">Анастасія</div><div style="font:700 3.5mm var(--body);white-space:nowrap">+380 96 105 23 65</div></div>
        <div><div style="font:600 2.8mm var(--body);color:var(--muted)">Дмитро</div><div style="font:700 3.5mm var(--body);white-space:nowrap">+380 50 750 89 33</div></div>
        <div><div style="font:600 2.8mm var(--body);color:var(--coral-l)">Робочий · Telegram</div><div style="font:700 3.5mm var(--body);white-space:nowrap">+380 68 733 31 58</div></div>
      </div>
    </div>
  </div></section>''')

beauty_css = '.feat{display:grid;gap:2.4mm}.feat div{display:flex;gap:2.6mm;align-items:center;font:600 3.9mm var(--body)}.feat i{width:2.4mm;height:2.4mm;border-radius:.6mm;background:linear-gradient(135deg,var(--blue-l),var(--coral));flex:none}'
fly['flyer-2-beauty'] = page('Листівка 2 — бʼюті-майстрам', f'''
<section class="page a5" style="background:#FFF6F2;color:#1E1A24">
  <div style="position:absolute;inset:0;background:radial-gradient(70% 45% at 100% 0%,rgba(255,61,110,.18),transparent 60%),radial-gradient(60% 40% at 0% 100%,rgba(53,80,240,.14),transparent 60%)"></div>
  <div class="safe" style="display:grid;grid-template-rows:auto auto auto 1fr auto;gap:5mm">
    <div class="row" style="gap:3mm"><img src="{MARK}" style="width:13mm"><div class="light" style="font-size:6mm;background:none">{WM}</div></div>
    <div style="display:grid;gap:2.5mm;margin-top:2mm"><div class="k" style="font-size:3mm;color:#D9415E">для бʼюті-майстрів</div>
      <div style="font:700 8mm/1.05 var(--display);letter-spacing:-.04em">Свій сайт,<br>де клієнтки<br>записуються самі</div></div>
    <div style="border-radius:4mm;overflow:hidden;box-shadow:0 4mm 10mm rgba(30,26,36,.22);border:.4mm solid #fff;height:46mm">
      <img src="{rel('assets/work/suptelia.jpg')}" style="width:100%;height:100%;object-fit:cover;object-position:top;display:block"></div>
    <div style="display:grid;grid-template-columns:1fr 30mm;gap:5mm;align-items:start">
      <div class="feat"><div><i></i>Онлайн-запис 24/7</div><div><i></i>Прайс і фото «до / після»</div><div><i></i>Відгуки клієнток</div><div><i></i>Ви самі змінюєте ціни й фото</div></div>
      <div style="display:grid;gap:1.5mm;justify-items:center"><div class="qr" style="width:30mm;height:30mm;border:.3mm solid #EADDE0"><img src="qr-brows.png"></div>
      <div style="font:700 2.6mm var(--body);text-align:center;color:#5A5262">подивитись<br>живий приклад</div></div></div>
    <div style="display:grid;gap:3mm;padding-top:4mm;border-top:.3mm solid #EADDE0;align-self:end">
      <div style="display:flex;align-items:baseline;justify-content:space-between;gap:4mm"><div style="font:700 3.4mm var(--body);color:#5A5262">готовий сайт<br>під ваш бренд</div>
      <div style="font:800 11mm/1 var(--display);letter-spacing:-.04em;color:#D9415E;white-space:nowrap">від $100 <s style="font:600 4.5mm var(--body);color:#9A8FA0">$200</s></div></div>
      <div style="display:flex;flex-wrap:wrap;gap:2mm 6mm;font:600 3.2mm var(--body);color:#1E1A24"><span class="row">{I_TG}{TG}</span><span class="row">{I_IG}{IG}</span></div>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:2mm;font:600 2.7mm/1.3 var(--body);color:#1E1A24">
        <div><span style="opacity:.7">Анастасія</span><br><b style="font-size:3.1mm;white-space:nowrap">+380 96 105 23 65</b></div>
        <div><span style="opacity:.7">Дмитро</span><br><b style="font-size:3.1mm;white-space:nowrap">+380 50 750 89 33</b></div>
        <div><span style="opacity:.7">Робочий · Telegram</span><br><b style="font-size:3.1mm;white-space:nowrap">+380 68 733 31 58</b></div></div></div>
  </div></section>''', beauty_css)

biz_css = '.svc{display:grid;grid-template-columns:1fr 1fr;gap:3.5mm}.svc div{background:#F4F5FB;border:.3mm solid #E3E5EF;border-radius:3mm;padding:3.6mm;display:grid;gap:1.4mm}.svc b{font:700 4.1mm var(--display);letter-spacing:-.02em;color:#141726}.svc span{font:500 3mm/1.35 var(--body);color:#555A72}'
fly['flyer-3-business'] = page('Листівка 3 — для бізнесу', f'''
<section class="page a5 light">
  <div style="position:absolute;left:0;right:0;top:0;height:74mm;background:var(--ink)"><div class="dark grid" style="position:absolute;inset:0"></div>
    <img src="{rel('images-3d/orbit-3d.png')}" style="position:absolute;right:-6mm;top:4mm;width:66mm;opacity:.9"></div>
  <div class="safe" style="display:grid;grid-template-rows:auto 40mm auto 1fr auto;gap:5mm">
    <div class="row" style="gap:3mm;color:#fff"><img src="{MARK}" style="width:13mm"><div style="font-size:6mm">{WM}</div></div>
    <div style="color:#fff;font:700 8.4mm/1.08 var(--display);letter-spacing:-.04em;align-self:end">Автоматизуємо<br>рутину вашого<br>бізнесу</div>
    <div style="font:500 3.6mm/1.45 var(--body);color:#555A72;margin-top:3mm">Заявки, документи, таблиці й облік — без ручної роботи. Двоє розробників, повний цикл: від ідеї до запуску й підтримки.</div>
    <div class="svc">
      <div><b>CRM-система</b><span>клієнти, угоди, задачі, склад, звіти, ролі</span></div>
      <div><b>Telegram-боти</b><span>запис, заявки, продажі, сповіщення</span></div>
      <div><b>Документи</b><span>договори, рахунки, ТТН, перевірка сканів</span></div>
      <div><b>Excel і таблиці</b><span>каталоги, звіти, синхронізація</span></div>
      <div><b>Сайти</b><span>лендінги, сайти компаній, магазини</span></div>
      <div><b>AI</b><span>розумний пошук, обробка документів</span></div></div>
    <div style="display:grid;grid-template-columns:1fr 31mm;gap:6mm;align-items:end">
      <div style="display:grid;gap:2.6mm"><div style="font:700 4.4mm var(--display);color:#141726">Короткий аудит — <span style="color:var(--pink)">безкоштовно</span></div>
      <div style="font:500 3mm/1.4 var(--body);color:#555A72">Розкажіть, що у вас робиться вручну — підкажемо, що автоматизувати і скільки це коштує.</div>
      {contacts('#141726', '3.1mm', '1.3mm')}</div>
      <div class="qr" style="width:31mm;height:31mm;border:.3mm solid #E3E5EF"><img src="qr-ink.png"></div></div>
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:2mm;font:600 2.7mm/1.3 var(--body);color:#141726">
        <div><span style="opacity:.7">Анастасія</span><br><b style="font-size:3.1mm;white-space:nowrap">+380 96 105 23 65</b></div>
        <div><span style="opacity:.7">Дмитро</span><br><b style="font-size:3.1mm;white-space:nowrap">+380 50 750 89 33</b></div>
        <div><span style="opacity:.7">Робочий · Telegram</span><br><b style="font-size:3.1mm;white-space:nowrap">+380 68 733 31 58</b></div></div>
  </div></section>''', biz_css)

# ---------------- ВІЗИТКА D: градієнт (лице) + код (зворот) в одній палітрі ----------------
# Кожна палітра: градієнт лиця, фон звороту, світіння, кольори коду, смужка.
PAL = {
  'D1-neon':   dict(front='linear-gradient(125deg,#3550F0 0%,#7A3CE0 45%,#FF3D6E 80%,#FF6A45 100%)',
                    back='#120C26', glow1='rgba(83,95,255,.42)', glow2='rgba(255,61,110,.34)',
                    key='#9AA8FF', str='#FF8FB4', com='#8C82B8', punc='#FF9A7A', txt='#E9E6F7', bar='linear-gradient(90deg,#3550F0,#7A3CE0,#FF3D6E,#FF6A45)'),
  'D2-night':  dict(front='linear-gradient(125deg,#1C2470 0%,#4B2A9A 45%,#B0337E 85%,#E0526A 100%)',
                    back='#0D0B1E', glow1='rgba(75,42,154,.55)', glow2='rgba(176,51,126,.35)',
                    key='#A99CFF', str='#F28DB8', com='#7C74A6', punc='#E0A0FF', txt='#E6E3F5', bar='linear-gradient(90deg,#1C2470,#4B2A9A,#B0337E,#E0526A)'),
  'D3-sunset': dict(front='linear-gradient(125deg,#FF6A45 0%,#FF3D6E 40%,#9B3CE0 80%,#4B4FF0 100%)',
                    back='#1A0E1F', glow1='rgba(255,106,69,.35)', glow2='rgba(155,60,224,.38)',
                    key='#FFB088', str='#FFD08A', com='#A98AA8', punc='#FF7DA0', txt='#F6EBEF', bar='linear-gradient(90deg,#FF6A45,#FF3D6E,#9B3CE0,#4B4FF0)'),
}
for key, c in PAL.items():
    css = (f".codeD{{font:500 2.35mm/1.6 var(--mono);color:{c['txt']}}}.codeD .c{{color:{c['com']}}}.codeD .s{{color:{c['str']}}}.codeD .k2{{color:{c['key']}}}.codeD .p{{color:{c['punc']}}}"
           f".backD{{background:{c['back']}}}.backD::before{{content:'';position:absolute;inset:0;background:radial-gradient(70% 100% at 0% 0%,{c['glow1']},transparent 60%),radial-gradient(60% 90% at 100% 100%,{c['glow2']},transparent 60%)}}"
           ".wmW i,.wmW b{color:#fff}")
    cards['card-' + key] = page('Візитка ' + key, f"""
<section class="page card" style="background:{c['front']}"><div class="safe" style="display:grid;place-items:center;text-align:center;gap:1.5mm">
  <img src="{MARK}" style="width:17mm;filter:drop-shadow(0 1mm 2mm rgba(0,0,0,.35))">
  <div style="font-size:6.6mm" class="wmW">{WM}</div>
  <div style="font:700 2.1mm var(--body);letter-spacing:.16em;text-transform:uppercase;opacity:.92">digital studio</div>
</div></section>
<section class="page card backD"><div class="safe" style="display:grid;grid-template-columns:1fr 16.5mm;gap:2.5mm;align-items:center">
  <div class="codeD" style="font-size:2.05mm;line-height:1.5"><span class="c">// звʼязатися</span><br>
  <span class="k2">telegram</span>: <span class="s">"{TG}"</span>,<br><span class="k2">instagram</span>: <span class="s">"{IG}"</span>,<br>
  <span class="k2">phone</span>: <span class="p">{{</span><br>
  &nbsp;&nbsp;Анастасія: <span class="s">"+380 96 105 23 65"</span>,<br>
  &nbsp;&nbsp;Дмитро: <span class="s">"+380 50 750 89 33"</span>,<br>
  &nbsp;&nbsp;робочий_tg: <span class="s">"+380 68 733 31 58"</span><br><span class="p">}}</span></div>
  <div style="display:grid;gap:1mm;justify-items:center"><div class="qr" style="width:16.5mm;height:16.5mm;box-shadow:0 0 0 .5mm rgba(255,255,255,.12)"><img src="qr-dark.png"></div>
  <div style="font:700 1.6mm/1.25 var(--body);color:{c['com']};text-align:center">сайт ·<br>порахуй ціну</div></div>
</div><div style="position:absolute;left:0;right:0;bottom:0;height:1.3mm;background:{c['bar']}"></div></section>""", css)

# ---------------- ВІЗИТКА-НОУТБУК: розкладачка 90 × 100 мм, згин посередині ----------------
c = PAL['D1-neon']
keys = ''.join('<i></i>' for _ in range(13 * 4))
laptop_css = (".sheet{width:calc(90mm + 4mm);height:calc(100mm + 4mm)}"
  ".half{position:absolute;left:0;right:0;height:calc(50mm + 2mm)}.top{top:0}.bot{bottom:0}"
  ".fold{position:absolute;left:0;right:0;top:calc(50% - .1mm);height:.2mm;background:repeating-linear-gradient(90deg,rgba(255,255,255,.0) 0 2mm,rgba(255,255,255,.0) 2mm 4mm)}"
  f".codeD{{font:500 2.05mm/1.5 var(--mono);color:{c['txt']}}}.codeD .c{{color:{c['com']}}}.codeD .s{{color:{c['str']}}}.codeD .k2{{color:{c['key']}}}.codeD .p{{color:{c['punc']}}}"
  ".kb{display:grid;grid-template-columns:repeat(13,1fr);gap:.55mm}.kb i{height:3.1mm;border-radius:.6mm;background:#1E1C2E;box-shadow:inset 0 -.25mm 0 rgba(0,0,0,.5),0 0 0 .1mm rgba(255,255,255,.06)}"
  ".wmW i,.wmW b{color:#fff}")
cards['laptop-card-neon'] = page('Візитка-ноутбук', f"""
<!-- СТОРОНА 1 (зовнішня): верх = кришка (надруковано догори дриґом, щоб у закритому вигляді було рівно), низ = дно ноутбука -->
<section class="page sheet" style="background:#0E0C1C">
  <div class="half top" style="background:{c['front']};transform:rotate(180deg)">
    <div class="safe" style="display:grid;place-items:center;text-align:center;gap:1.4mm;inset:calc(2mm + 4mm)">
      <img src="{MARK}" style="width:16mm;filter:drop-shadow(0 1mm 2mm rgba(0,0,0,.35))">
      <div class="wmW" style="font-size:5.6mm">{WM}</div>
      <div style="font:700 1.9mm var(--body);letter-spacing:.18em;text-transform:uppercase;opacity:.9">digital studio</div></div></div>
  <div class="half bot" style="background:#14122A">
    <div style="position:absolute;inset:0;background:radial-gradient(60% 90% at 100% 100%,{c['glow2']},transparent 60%)"></div>
    <div style="position:absolute;left:8mm;right:8mm;bottom:7mm;display:flex;justify-content:space-between">{''.join('<span style="width:6mm;height:1.6mm;border-radius:1mm;background:#2A2740"></span>' for _ in range(2))}</div>
    <div style="position:absolute;left:8mm;right:8mm;top:9mm;display:flex;justify-content:space-between">{''.join('<span style="width:6mm;height:1.6mm;border-radius:1mm;background:#2A2740"></span>' for _ in range(2))}</div>
    <div style="position:absolute;inset:0;display:grid;place-items:center;text-align:center;font:600 2mm/1.6 var(--mono);color:{c['com']}">
      <div>model: <span style="color:{c['str']}">PH-2026</span> · made in Ukraine 🇺🇦<br>{IG} · {TG}</div></div></div>
</section>
<!-- СТОРОНА 2 (внутрішня): верх = екран з контактами, низ = клавіатура з QR замість тачпада -->
<section class="page sheet" style="background:#0E0C1C">
  <div class="half top" style="background:#1A1830">
    <div style="position:absolute;left:4.2mm;right:4.2mm;top:4.2mm;bottom:3mm;border-radius:1.6mm;background:{c['back']};overflow:hidden">
      <div style="position:absolute;inset:0;background:radial-gradient(70% 100% at 0% 0%,{c['glow1']},transparent 60%),radial-gradient(60% 90% at 100% 100%,{c['glow2']},transparent 60%)"></div>
      <div style="position:absolute;left:0;right:0;top:0;height:3.2mm;background:rgba(255,255,255,.05);display:flex;align-items:center;gap:.9mm;padding-left:2mm">
        <span style="width:1.2mm;height:1.2mm;border-radius:50%;background:#FF5F57"></span><span style="width:1.2mm;height:1.2mm;border-radius:50%;background:#FEBC2E"></span><span style="width:1.2mm;height:1.2mm;border-radius:50%;background:#28C840"></span>
        <span style="font:500 1.5mm var(--mono);color:{c['com']};margin-left:1.5mm">contacts.js — pixel hata</span></div>
      <div class="codeD" style="position:absolute;left:3.2mm;top:5.2mm;right:3mm"><span class="c">// звʼязатися</span><br>
      <span class="k2">telegram</span>: <span class="s">"{TG}"</span>,<br><span class="k2">instagram</span>: <span class="s">"{IG}"</span>,<br>
      <span class="k2">phone</span>: <span class="p">{{</span><br>&nbsp;&nbsp;Анастасія: <span class="s">"+380 96 105 23 65"</span>,<br>
      &nbsp;&nbsp;Дмитро: <span class="s">"+380 50 750 89 33"</span>,<br>&nbsp;&nbsp;робочий_tg: <span class="s">"+380 68 733 31 58"</span><br><span class="p">}}</span></div></div>
    <span style="position:absolute;left:50%;top:1.9mm;width:1.1mm;height:1.1mm;margin-left:-.55mm;border-radius:50%;background:#33304A"></span></div>
  <div class="half bot" style="background:linear-gradient(180deg,#24223A,#1A1830)">
    <div style="position:absolute;left:0;right:0;top:0;height:1.2mm;background:{c['bar']};opacity:.9"></div>
    <div class="kb" style="position:absolute;left:6mm;right:6mm;top:4.5mm">{keys}</div>
    <div style="position:absolute;left:50%;bottom:4mm;transform:translateX(-50%);display:flex;align-items:center;gap:2.4mm">
      <div class="qr" style="width:15mm;height:15mm;border-radius:1.6mm;padding:1mm"><img src="qr-dark.png"></div>
      <div style="font:700 1.9mm/1.35 var(--body);color:#C9C6E0">натисни тачпад 😉<br><span style="color:{c['com']};font-weight:600">сайт · порахуй ціну</span></div></div>
  </div>
</section>""", laptop_css)

# ---------------- ВІЗИТКА КОМАНДИ: Анастасія + Дмитро (палітра «Неон») ----------------
c = PAL['D1-neon']
css = (f".codeD{{font:500 1.95mm/1.5 var(--mono);color:{c['txt']}}}.codeD .c{{color:{c['com']}}}.codeD .s{{color:{c['str']}}}.codeD .k2{{color:{c['key']}}}"
       f".backD{{background:{c['back']}}}.backD::before{{content:'';position:absolute;inset:0;background:radial-gradient(70% 100% at 0% 0%,{c['glow1']},transparent 60%),radial-gradient(60% 90% at 100% 100%,{c['glow2']},transparent 60%)}}"
       ".wmW i,.wmW b{color:#fff}"
       ".nm{font:700 2.75mm/1.1 var(--display);letter-spacing:-.02em;color:#fff}"
       ".role{font:800 1.5mm var(--body);letter-spacing:.12em;text-transform:uppercase;background:linear-gradient(90deg,#9AA8FF,#FF8FB4,#FF9A7A);-webkit-background-clip:text;background-clip:text;color:transparent}"
       ".ph{font:600 2.2mm var(--mono);color:" + c['str'] + "}")
def person(name, role, phone):
    return f'<div style="display:grid;gap:.6mm"><div class="nm">{name}</div><div class="role">{role}</div><div class="ph">{phone}</div></div>'
cards['card-team-neon'] = page('Візитка команди', f"""
<section class="page card" style="background:{c['front']}"><div class="safe" style="display:grid;place-items:center;text-align:center;gap:1.5mm">
  <img src="{MARK}" style="width:17mm;filter:drop-shadow(0 1mm 2mm rgba(0,0,0,.35))">
  <div style="font-size:6.6mm" class="wmW">{WM}</div>
  <div style="font:700 2.1mm var(--body);letter-spacing:.16em;text-transform:uppercase;opacity:.92">digital studio</div>
</div></section>
<section class="page card backD"><div class="safe" style="display:grid;grid-template-columns:1fr 16mm;gap:3mm;align-items:center">
  <div style="display:grid;gap:2.2mm">
    {person('Анастасія Коцубенко', 'UI/UX design · frontend', '+380 96 105 23 65')}
    {person('Дмитро Завадський', 'full-stack · backend · AI', '+380 50 750 89 33')}
    <div class="codeD" style="padding-top:1.4mm;border-top:.2mm solid rgba(255,255,255,.12)">
      <span class="k2">telegram</span>: <span class="s">"{TG}"</span> <span class="c">· +380 68 733 31 58</span><br>
      <span class="k2">instagram</span>: <span class="s">"{IG}"</span></div>
  </div>
  <div style="display:grid;gap:1mm;justify-items:center"><div class="qr" style="width:16mm;height:16mm;box-shadow:0 0 0 .5mm rgba(255,255,255,.12)"><img src="qr-dark.png"></div>
  <div style="font:700 1.55mm/1.25 var(--body);color:{c['com']};text-align:center">сайт ·<br>порахуй ціну</div></div>
</div><div style="position:absolute;left:0;right:0;bottom:0;height:1.3mm;background:{c['bar']}"></div></section>""", css)

for name, html in {**cards, **fly}.items():
    open(os.path.join(SRC, name + '.html'), 'w', encoding='utf-8').write(html)
print('built', len(cards), 'cards,', len(fly), 'flyers')
