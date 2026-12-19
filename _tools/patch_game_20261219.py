"""Страница студии Rokki & Mikki (/game/) — слово Кенана 19.12.2026.

«Веб-услуги» теперь в главном меню; страница открыта (без noindex); цены — в манатах (правило Кенана
11.11.2026: все цены сайта только в AZN, ePoint принимает только AZN; перевод по курсу 1 USD = 1,70 AZN:
$499 → 850, $999 → 1700); под каждым стилем — «Оплатить онлайн» через ePoint (сервер
api.ragimoff.org/api/billing/epoint/training, коды web-w1…web-w6) и прежняя кнопка WhatsApp;
добавлен азербайджанский язык (раньше EN и RU).
Запуск из корня сайта: python _tools/patch_game_20261219.py  (повторный запуск ничего не меняет)
"""
import io
import json
import re

P = "game/index.html"
s = io.open(P, encoding="utf-8").read()
if 'data-set="az"' in s:
    print("уже применено")
    raise SystemExit(0)


def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (a[:80], c)
    s = s.replace(a, b)


rep('<meta name="robots" content="noindex, nofollow">', '<meta name="robots" content="index, follow">')
rep('<button type="button" data-set="en" aria-pressed="true">EN</button>',
    '<button type="button" data-set="az" aria-pressed="false">AZ</button>\n    <button type="button" data-set="en" aria-pressed="true">EN</button>')

# цены в AZN и кнопка онлайн-оплаты у каждого стиля
STYLE = {"Blade%20and%20ink": "web-w1", "Neon%20rain": "web-w2", "Observatory": "web-w3",
         "Workshop": "web-w4", "Ceramic%20and%20air": "web-w5"}
for name, code in STYLE.items():
    old = re.search(r'<span class="pr"><s>\$999</s>\$499</span><a class="btn" href="(https://wa\.me/994702200376\?text=[^"]*%22'
                    + re.escape(name) + r'%22[^"]*)" data-t="w_buy">I want this</a>', s)
    assert old, name
    s = s.replace(old.group(0),
                  '<span class="pr"><s>1700 AZN</s>850 AZN</span><span class="acts"><a class="btn" href="%s" data-t="w_buy">I want this</a>'
                  '<button class="btn fill pay" type="button" data-prog="%s" data-price="850" data-t="pay">Pay online</button></span>'
                  % (old.group(1), code))
old = re.search(r'<span class="pr">\$999</span><a class="btn" href="(https://wa\.me/994702200376\?text=[^"]*own%20style[^"]*)" data-t="w_buy6">Start</a>', s)
assert old, "w6"
s = s.replace(old.group(0),
              '<span class="pr">1700 AZN</span><span class="acts"><a class="btn" href="%s" data-t="w_buy6">Start</a>'
              '<button class="btn fill pay" type="button" data-prog="web-w6" data-price="1700" data-t="pay">Pay online</button></span>'
              % old.group(1))

# окно оплаты (тексты — через data-t, как вся страница)
MODAL = '''
<div class="paybox" id="paybox" hidden>
  <form class="paycard" id="payform" novalidate>
    <span class="mono" data-t="m_tag">Online payment</span>
    <h3 id="paytitle"></h3>
    <p class="payprice" id="payprice"></p>
    <label><span data-t="m_name">Your name</span><input name="name" autocomplete="name" required></label>
    <label><span data-t="m_phone">Phone (WhatsApp)</span><input name="phone" type="tel" autocomplete="tel" inputmode="tel" required></label>
    <div class="payway">
      <label><input type="radio" name="mode" value="prepay" checked> <span data-t="m_card">Card, in full</span></label>
      <label><input type="radio" name="mode" value="installment"> <span data-t="m_inst">Bank installments</span></label>
    </div>
    <p class="paynote" data-t="m_note">After payment we will contact you to discuss the brief and the timeline.</p>
    <p class="paymsg" id="paymsg"></p>
    <div class="payacts"><button class="btn" type="button" id="paycancel" data-t="m_cancel">Cancel</button><button class="btn fill" type="submit" id="paygo" data-t="m_go">Go to payment</button></div>
    <p class="paynote mono" data-t="m_secure">Secure payment via ePoint · AZN</p>
  </form>
</div>
'''
rep('</main>', '</main>' + MODAL)

CSS = '''
/* 19.12.2026: две кнопки у стиля и окно онлайн-оплаты (ePoint) */
.world .buy { flex-wrap: wrap; }
.world .acts { display: flex; gap: 8px; flex-wrap: wrap; }
button.btn { background: none; cursor: pointer; }
.paybox { position: fixed; inset: 0; z-index: 90; display: grid; place-items: center; padding: 18px; background: rgba(5,6,7,.78); backdrop-filter: blur(6px); }
.paybox[hidden] { display: none; }
.paycard { width: min(440px, 100%); max-height: 92vh; overflow: auto; background: var(--ink-2); border: 1px solid var(--line); padding: 26px 24px; display: grid; gap: 12px; color: var(--paper); }
.paycard h3 { font: 700 clamp(22px, 3vw, 30px)/1.1 var(--display); margin: 0; text-transform: uppercase; }
.payprice { font: 700 26px/1 var(--display); margin: 0; color: var(--teal); }
.paycard label { display: grid; gap: 6px; font: 500 12px/1.3 var(--mono); letter-spacing: .06em; color: var(--dim); }
.paycard input[name=name], .paycard input[name=phone] { font: 16px/1.3 system-ui, sans-serif; padding: 12px 12px; background: var(--ink); color: var(--paper); border: 1px solid var(--line); }
.payway { display: grid; gap: 8px; }
.payway label { display: flex; gap: 10px; align-items: center; font-size: 14px; letter-spacing: 0; color: var(--paper); font-family: system-ui, sans-serif; }
.paynote { margin: 0; font: 13px/1.5 system-ui, sans-serif; color: var(--dim); }
.paymsg { margin: 0; color: var(--wine); font: 14px/1.4 system-ui, sans-serif; min-height: 1em; }
.payacts { display: flex; gap: 10px; justify-content: flex-end; flex-wrap: wrap; }
'''
rep('</style>', CSS + '</style>')

AZ = {
    "lead": "İki qardaş süni intellektlə saytlar, oyunlar və tətbiqlər hazırlayır. Atamız kömək edir.",
    "scroll": "Aşağı sürüşdürün", "m_tag": "Biz kimik",
    "manifest": "Rokki və Mikki qardaşdır. Biz dünyalar uydururuq və onları sınayırıq. Kodu süni intellekt agenti yazır. Atamız kömək edir.",
    "h_games": "Oyunlar", "h_games_n": "03 oyun · hamısını oynamaq olar",
    "g1_tag": "3D-kvest · Windows · Android", "g1_name": "Tərk edilmiş mağaza",
    "g1_text": "Bağlı mebel mağazasında gecə növbəsi: işıqlı nümunə qonaq otaqları, uzun keçidlər və adi divan olmayan bir divan. Birinci səviyyə hazırdır və pulsuzdur.",
    "g1_f1": "Godot 4 · təxminən 70 min sətir GDScript", "g1_f2": "1-ci səviyyə «Gecə növbəsi», versiya 1.0.3",
    "g1_f3": "Windows və Android", "g1_b1": "Windows · 109 MB", "g1_b2": "Android · 98 MB",
    "g2_tag": "Onlayn şahmat · Telegram",
    "g2_text": "Telegram daxilində şahmat, heç nə quraşdırmaq lazım deyil: real vaxtda partiyalar, turnirlər, komanda «ölkələr müharibəsi», tapşırıqlar və dərslər.",
    "g2_f1": "Təxminən 53 min sətir · TypeScript, React, Python", "g2_f2": "Bir neçə səviyyədə Stockfish-ə qarşı oyun",
    "g2_f3": "Kod açıqdır", "g2_b1": "Telegram-da oyna", "g2_b2": "Mənbə kodu",
    "g3_tag": "3D-macəra · Windows · Android", "g3_name": "Tərk edilmiş akvapark",
    "g3_text": "Tərk edilmiş akvaparkı yenidən işə salmaq lazımdır. Uşaqlar üçün 3D-macəra: kəşf et, yolu tap və parkı həyata qaytar.",
    "g3_f1": "Godot 4 · versiya 3.0.5", "g3_f2": "Bütün qrafika quraşdırma faylının içindədir, internet lazım deyil",
    "g3_f3": "Windows və Android", "g3_b1": "Windows · 140 MB", "g3_b2": "Android · 131 MB",
    "h_web": "Saytlar", "h_web_n": "Canlı işlər", "s1_tag": "Tam sayt · üç dil",
    "s1_text": "Psixologiya məktəbinin və praktikasının saytı: proqramlar, konsultasiyalar, bloq, qeydiyyat formaları və onlayn ödəniş. Tamamilə süni intellekt agenti ilə hazırlanıb.",
    "s1_ask": "Belə sayt istəyirsiniz?", "price_req": "Qiymət sorğu ilə", "order": "Sifariş et", "open": "Sayta keç",
    "s2_tag": "Onlayn kitab mağazası · sayt içində sayt", "s2_name": "Kitab mağazası",
    "s2_text": "Üz qabıqlı kitab kataloqu, daxili oxu proqramında pulsuz oxu, səbət və kartla ödəniş.",
    "s2_ask": "Belə mağaza istəyirsiniz?", "price_req2": "Qiymət sorğu ilə", "order2": "Sifariş et", "open2": "Mağazaya keç",
    "h_menu": "Üslubunuzu seçin", "h_menu_n": "Menyuda altı üslub", "w_buy": "Bunu istəyirəm", "w_buy6": "Başlayaq",
    "w1": "Qılınc və tuş", "w1d": "Açıqca yox, filmdən kadr: məbəd həyəti, səhər dumanı, koda çevrilən qığılcımlar.",
    "w1f": "Kinostudiyalar, idman, oyunlar, cəsur brendlər üçün",
    "w2": "Neon yağış", "w2d": "Sakit kiberpank: hərflərdə maye xrom, yaş şüşə, demək olar ki, qara fonda bir soyuq neon.",
    "w2f": "IT-startaplar, fintex, oyunlar, gecə klubları üçün",
    "w3": "Rəsədxana", "w3d": "Köhnə ulduz atlası uçuşları idarəetmə mərkəzi ilə görüşür: orbitlər, telemetriya, tünd göy fonda ulduz qızılı.",
    "w3f": "Təhsil, elm, kosmik layihələr və maliyyə üçün",
    "w4": "Emalatxana", "w4d": "İxtiraçının kabineti: qravüralar, çertyojlar, latun cihazlar və buxar.",
    "w4f": "Sənətkar brendləri, emalatxanalar, muzeylər və kitablar üçün",
    "w5": "Keramika və hava", "w5d": "İsti minimalizm: fil sümüyü və kətan, kadrda bir əşya, iri şrift və çoxlu boş məkan.",
    "w5f": "Memarlar, interyer, fotoqraflar və qalereyalar üçün",
    "w6": "Öz dünyanız", "w6d": "Sizin brendiniz, sizin hekayəniz: sıfırdan, yalnız sizin üçün üslub.", "w6f": "Tapşırıqdan istifadəyə verilənə qədər",
    "h_srv": "Nə edirik", "h_srv_n": "Sorğu ilə",
    "v1": "Saytlar", "v1t": "Kodla yaradılmış hərəkətli lendinqlər, tam saytlar və onlayn mağazalar, telefonda sürətli.",
    "v2": "Oyunlar", "v2t": "Telegram, Windows və Android üçün oyunlar: kağız üzərində ideyadan oynanıla bilən versiyaya qədər.",
    "v3": "Tətbiqlər", "v3t": "Sizin tapşırıqlarınız üçün süni intellektlə hazırlanmış biznes tətbiqləri və alətlər.",
    "c_tag": "Bizə yazın", "c_wa": "WhatsApp-da yazın", "f_note": "Süni intellekt agenti ilə hazırlanıb",
    "pay": "Onlayn ödə", "p_tag": "Onlayn ödəniş", "m_name": "Adınız", "m_phone": "Telefon (WhatsApp)",
    "m_card": "Kartla, tam məbləğ", "m_inst": "Bank taksiti",
    "m_note": "Ödənişdən sonra tapşırığı və müddətləri müzakirə etmək üçün sizinlə əlaqə saxlayacağıq.",
    "m_cancel": "Ləğv et", "m_go": "Ödənişə keç", "m_secure": "Təhlükəsiz ödəniş · ePoint · AZN",
}
RU_ADD = {"pay": "Оплатить онлайн", "m_tag": "Онлайн-оплата", "m_name": "Ваше имя", "m_phone": "Телефон (WhatsApp)",
          "m_card": "Картой, всей суммой", "m_inst": "Рассрочка банка",
          "m_note": "После оплаты мы свяжемся с вами, чтобы обсудить задание и сроки.",
          "m_cancel": "Отмена", "m_go": "Перейти к оплате", "m_secure": "Безопасная оплата · ePoint · AZN"}
MSG = {"az": {"need": "Ad və telefonu yazın.", "err": "Ödənişi açmaq alınmadı. Bizə WhatsApp-da yazın: +994 70 220 03 76.", "wait": "Gözləyin…"},
       "ru": {"need": "Укажите имя и телефон.", "err": "Не удалось открыть оплату. Напишите нам в WhatsApp: +994 70 220 03 76.", "wait": "Подождите…"},
       "en": {"need": "Enter your name and phone.", "err": "The payment could not be opened. Write to us on WhatsApp: +994 70 220 03 76.", "wait": "Please wait…"}}

# m_tag уже занят разделом «Кто мы» — у окна оплаты свой ключ
s = s.replace('<span class="mono" data-t="m_tag">Online payment</span>', '<span class="mono" data-t="p_tag">Online payment</span>')
RU_ADD["p_tag"] = RU_ADD.pop("m_tag")

i = s.index('var RU = {')
j = s.index('};', i)
ru_body = s[i + len('var RU = {'):j].rstrip()
ru_body += ", " + ", ".join('%s: %s' % (k, json.dumps(v, ensure_ascii=False)) for k, v in RU_ADD.items()) + " "
az_obj = "var AZ = {" + ", ".join('%s: %s' % (k, json.dumps(v, ensure_ascii=False)) for k, v in AZ.items()) + "};\n  "
s = s[:i] + az_obj + 'var RU = {' + ru_body + s[j:]

rep('var d = l === "ru" ? RU : EN;', 'var d = l === "ru" ? RU : (l === "az" ? AZ : EN);')
rep('setLang(saved || ((navigator.language || "en").slice(0, 2) === "ru" ? "ru" : "en"));',
    '''var site = null; try { site = localStorage.getItem("r11_lang"); } catch (e) {}   /* язык главного сайта */
  var nav2 = (navigator.language || "en").slice(0, 2);
  setLang(saved || (["az", "ru", "en"].indexOf(site) >= 0 ? site : (nav2 === "az" || nav2 === "ru" ? nav2 : "en")));

  /* ── онлайн-оплата стиля (ePoint, слово Кенана 19.12.2026) ── */
  var PMSG = ''' + json.dumps(MSG, ensure_ascii=False) + ''';
  var box = document.getElementById("paybox"), form = document.getElementById("payform"), cur = null;
  function pm(k) { return (PMSG[doc.lang] || PMSG.en)[k]; }
  document.querySelectorAll(".pay").forEach(function (b) {
    b.addEventListener("click", function () {
      var fig = b.closest(".world");
      cur = { prog: b.dataset.prog, price: b.dataset.price, title: fig ? fig.querySelector("b").textContent : "" };
      document.getElementById("paytitle").textContent = cur.title;
      document.getElementById("payprice").textContent = cur.price + " AZN";
      document.getElementById("paymsg").textContent = "";
      box.hidden = false; form.elements.name.focus();
    });
  });
  document.getElementById("paycancel").addEventListener("click", function () { box.hidden = true; });
  box.addEventListener("click", function (e) { if (e.target === box) box.hidden = true; });
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var name = form.elements.name.value.trim(), phone = form.elements.phone.value.trim(), msg = document.getElementById("paymsg");
    if (!name || phone.replace(/\\D/g, "").length < 7) { msg.textContent = pm("need"); return; }
    var go = document.getElementById("paygo"); go.disabled = true; msg.textContent = pm("wait");
    fetch("https://api.ragimoff.org/api/billing/epoint/training", { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: name, phone: phone, program: cur.prog, mode: form.elements.mode.value, lang: doc.lang }) })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (j && j.ok && j.redirect_url && String(j.total) === String(cur.price)) { location.href = j.redirect_url; return; }
        go.disabled = false; msg.textContent = pm("err");
      })
      .catch(function () { go.disabled = false; msg.textContent = pm("err"); });
  });''')

io.open(P, "w", encoding="utf-8", newline="\n").write(s)
print("готово")
