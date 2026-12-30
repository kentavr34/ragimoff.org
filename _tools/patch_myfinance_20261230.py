"""Раздел MyFinance первым на странице «Веб-услуги» (/game/) — слово Кенана 30.12.2026, ЦНС №5662. Запуск один раз из корня сайта.
Ролики — game/assets/myfinance-<az|ru|en>.mp4 (собирает Buhgalteriya/app/demo.py), приложение — app/myfinance.apk."""
import io

p = 'game/index.html'
t = io.open(p, encoding='utf-8', newline='').read(); crlf = '\r\n' in t; t = t.replace('\r\n', '\n')


def R(a, b):
    global t
    assert t.count(a) == 1, (t.count(a), a[:80]); t = t.replace(a, b)


HTML = '''  <section class="app" id="myfinance">
    <div class="head"><h2>MyFinance</h2><span class="mono" data-t="mf_n">Android app · version 1.3</span></div>
    <div class="app-in">
      <div class="phone"><video id="mfVideo" poster="assets/myfinance.jpg" src="assets/myfinance-en.mp4" muted loop playsinline controls preload="none" width="720" height="1470"></video></div>
      <div class="app-t">
        <p class="app-lead" data-t="mf_lead">Personal bookkeeping for all your accounts in one app: bank cards, cash, even a crypto wallet.</p>
        <p data-t="mf_p1">No need to type every expense. Take a statement from your bank as PDF, Excel, CSV or a screenshot and load it into the app: it reads the income and expenses, sorts them into categories and shows what is new. Nothing is added without your tap.</p>
        <p data-t="mf_p2">Moving from another app? Bring your records over from its export, Excel file or backup. And the AI agent looks through your records right inside the app and advises where to save and where income grows.</p>
        <ol class="app-steps"><li data-t="mf_s1">Install the app and open premium</li><li data-t="mf_s2">Load a bank statement: the app sorts it itself</li><li data-t="mf_s3">See where the money goes and ask the AI agent</li></ol>
        <ul class="facts"><li data-t="mf_f1">Free: accounts, records, reports, backup to a file</li><li data-t="mf_f2">Premium: 2.99 AZN, once — statements, receipts, import, Google Drive copy, AI agent</li><li data-t="mf_f3">AI without setup: 2 AZN a month, stop any time</li><li data-t="mf_f4">Records are stored on your phone, encrypted</li><li data-t="mf_f5">Android 8 and newer · the app is in Russian</li></ul>
        <div class="btns"><a class="btn fill" href="/app/myfinance.apk" download data-t="mf_b">Download for Android · 26 MB</a></div>
        <p class="mono app-how" data-t="mf_how">Open the downloaded file and allow the installation</p>
      </div>
    </div>
  </section>

'''
R('  <section class="manifest">\n', HTML + '  <section class="manifest">\n')
R('.sites { padding:', '''/* ── MyFinance (30.12.2026) ── */
.app { padding: clamp(60px, 10vh, 120px) 0 clamp(40px, 8vh, 90px); }
.app-in { display: grid; grid-template-columns: minmax(0, 340px) minmax(0, 1fr); gap: clamp(26px, 6vw, 96px); align-items: center; max-width: 1180px; margin: 0 auto; padding: 0 var(--pad); }
.phone { border: 1px solid var(--line); border-radius: 38px; padding: 10px; background: #000; }
.phone video { width: 100%; height: auto; aspect-ratio: 720 / 1470; border-radius: 29px; background: var(--ink-2); }
.app-t p { margin: 0 0 14px; max-width: 46ch; font-size: clamp(19px, 1.5vw, 23px); }
.app-t .app-lead { font-size: clamp(25px, 2.5vw, 38px); line-height: 1.2; max-width: 30ch; margin-bottom: 20px; }
.app-steps { list-style: none; counter-reset: s; margin: 24px 0; padding: 0; display: grid; gap: 12px; }
.app-steps li { counter-increment: s; display: grid; grid-template-columns: 44px minmax(0, 1fr); align-items: baseline; font-size: clamp(19px, 1.5vw, 23px); }
.app-steps li::before { content: counter(s); font-family: var(--display); font-weight: 700; font-size: 30px; line-height: 1; color: var(--teal); }
.app-t .app-how { margin-top: 14px; font-size: 12px; line-height: 1.6; }
@media (max-width: 860px) { .app-in { grid-template-columns: 1fr; } .phone { width: min(100%, 300px); margin: 0 auto; } }

.sites { padding:''')
AZ = {'mf_n': 'Android tətbiqi · versiya 1.3',
      'mf_lead': 'Bütün hesablarınız üçün şəxsi mühasibat bir tətbiqdə: bank kartları, nağd pul, hətta kriptovalyuta pulqabısı.',
      'mf_p1': 'Hər xərci əl ilə yazmağa ehtiyac yoxdur. Bankınızdan çıxarışı PDF, Excel, CSV və ya ekran şəkli kimi götürüb tətbiqə yükləyin: gəlir və xərcləri özü oxuyur, kateqoriyalara bölür və yeniləri göstərir. Siz toxunmadan heç nə əlavə olunmur.',
      'mf_p2': 'Başqa tətbiqdən keçirsiniz? Qeydlərinizi onun ixrac faylından, Excel cədvəlindən və ya ehtiyat nüsxəsindən köçürün. Süni intellekt agenti isə qeydlərinizi elə tətbiqin içində təhlil edir, harada qənaət etməyi və gəlirin harada artdığını göstərir.',
      'mf_s1': 'Tətbiqi quraşdırın və premiumu açın', 'mf_s2': 'Bank çıxarışını yükləyin: tətbiq onu özü bölüşdürür', 'mf_s3': 'Pulun hara getdiyinə baxın və agentdən soruşun',
      'mf_f1': 'Pulsuz: hesablar, qeydlər, hesabatlar, faylda ehtiyat nüsxə', 'mf_f2': 'Premium: 2,99 ₼, bir dəfə — çıxarışlar, çeklər, idxal, Google Drive nüsxəsi, süni intellekt agenti',
      'mf_f3': 'Süni intellekt quraşdırmadan: ayda 2 ₼, istənilən vaxt dayandırmaq olar', 'mf_f4': 'Qeydlər telefonunuzda şifrələnmiş saxlanılır', 'mf_f5': 'Android 8 və daha yeni · tətbiq rus dilindədir',
      'mf_b': 'Android üçün yükləyin · 26 MB', 'mf_how': 'Yüklənmiş faylı açın və quraşdırmaya icazə verin'}
RU = {'mf_n': 'Приложение для Android · версия 1.3',
      'mf_lead': 'Личная бухгалтерия по всем вашим счетам в одном приложении: карты, наличные, даже криптокошелёк.',
      'mf_p1': 'Не нужно вписывать каждую трату вручную. Возьмите в банке выписку в PDF, Excel, CSV или снимок экрана и загрузите в приложение: оно само разберёт доходы и расходы, разложит по категориям и покажет, что нового. Без вашего нажатия ничего не добавится.',
      'mf_p2': 'Переходите из другого приложения? Перенесите записи из его выгрузки, таблицы Excel или резервной копии. А ИИ-агент изучит ваши записи прямо в приложении и подскажет, где экономить и какой доход растёт.',
      'mf_s1': 'Установите приложение и откройте премиум', 'mf_s2': 'Загрузите выписку из банка: приложение разберёт её само', 'mf_s3': 'Посмотрите, куда уходят деньги, и спросите ИИ-агента',
      'mf_f1': 'Бесплатно: счета, записи, отчёты, копия в файл', 'mf_f2': 'Премиум: 2,99 ₼ один раз — выписки, чеки, импорт, копия на Google Диск, ИИ-агент',
      'mf_f3': 'ИИ без настройки: 2 ₼ в месяц, остановить можно в любой момент', 'mf_f4': 'Записи хранятся в вашем телефоне в зашифрованном виде', 'mf_f5': 'Android 8 и новее · приложение на русском языке',
      'mf_b': 'Скачать для Android · 26 МБ', 'mf_how': 'Откройте скачанный файл и разрешите установку'}
js = lambda d: ', '.join('%s: "%s"' % (k, v) for k, v in d.items())
R('  var AZ = {lead: "', '  var AZ = {' + js(AZ) + ', lead: "')
R('  var RU = {\n', '  var RU = {\n    ' + js(RU) + ',\n')
R('    nodes.forEach(function (n) { if (d[n.dataset.t] != null) n.textContent = d[n.dataset.t]; });',
  '    nodes.forEach(function (n) { if (d[n.dataset.t] != null) n.textContent = d[n.dataset.t]; });\n    var mv = document.getElementById("mfVideo"), ms = "assets/myfinance-" + (l === "ru" || l === "az" ? l : "en") + ".mp4"; if (mv && mv.getAttribute("src") !== ms) mv.src = ms;   /* подписи в ролике — на языке страницы */')
io.open(p, 'w', encoding='utf-8', newline='').write(t.replace('\n', '\r\n') if crlf else t); print(p, 'ок')
for f in ('assets/js/chrome.js', 'assets/js/site.js'):
    x = io.open(f, encoding='utf-8', newline='').read(); a = "sub: [['/game/#sites', t.nav.webSites]"; assert x.count(a) == 1, f
    io.open(f, 'w', encoding='utf-8', newline='').write(x.replace(a, "sub: [['/game/#myfinance', 'MyFinance'], ['/game/#sites', t.nav.webSites]")); print(f, 'ок')
