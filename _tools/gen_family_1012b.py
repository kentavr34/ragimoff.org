"""Запасной путь к gen_family_1012.py: другие модели DashScope с отдельной бесплатной квотой (асинхронный text2image).
Только бесплатные квоты: долг/исчерпание квоты — следующий ключ или модель, платное не трогаем.
python3 gen_family_1012b.py  ->  /tmp/fam_art/<имя>.png"""
import os, sys, time, requests
sys.path.insert(0, '/tmp')
import importlib.util
spec = importlib.util.spec_from_file_location('g', '/tmp/gen_family_1012.py')
g = importlib.util.module_from_spec(spec)
sys.argv = [sys.argv[0], '__none__']
try:
    spec.loader.exec_module(g)
except KeyError:
    pass
MODELS = [('qwen-image-plus', '928*1664'), ('qwen-image', '928*1664'), ('wan2.5-t2i-preview', '960*1696'),
          ('wan2.2-t2i-plus', '768*1344'), ('wan2.2-t2i-flash', '768*1344'), ('wan2.1-t2i-plus', '768*1344')]
URL = g.BASE + '/services/aigc/text2image/image-synthesis'


def run(key, model, size, prompt):
    h = {'Authorization': 'Bearer ' + key, 'Content-Type': 'application/json', 'X-DashScope-Async': 'enable'}
    p = {'size': size, 'n': 1, 'watermark': False, 'prompt_extend': False}
    if not model.startswith('qwen'):
        p['negative_prompt'] = g.NEG
    r = requests.post(URL, headers=h, json={'model': model, 'input': {'prompt': prompt + g.STYLE, **({'negative_prompt': g.NEG} if model.startswith('qwen') else {})},
                                            'parameters': p}, timeout=60)
    j = r.json()
    if r.status_code != 200:
        raise RuntimeError(str(j.get('code')) + ': ' + str(j.get('message'))[:160])
    tid = j['output']['task_id']
    for _ in range(90):
        time.sleep(5)
        t = requests.get(g.BASE + '/tasks/' + tid, headers={'Authorization': 'Bearer ' + key}, timeout=60).json()
        st = t['output'].get('task_status')
        if st == 'SUCCEEDED':
            return t['output']['results'][0]['url']
        if st in ('FAILED', 'CANCELED', 'UNKNOWN'):
            raise RuntimeError(str(t['output'].get('code')) + ': ' + str(t['output'].get('message'))[:160])
    raise RuntimeError('timeout')


names = [a for a in os.environ.get('NAMES', ' '.join(g.ART)).split()]
for name in names:
    fn = '%s/%s.png' % (g.OUT, name)
    if os.path.exists(fn):
        print('есть', name); continue
    done = False
    for model, size in MODELS:
        for kname, key in g.KEYS:
            try:
                url = run(key, model, size, g.ART[name])
                open(fn, 'wb').write(requests.get(url, timeout=300).content)
                print('готово', name, model, kname); done = True; break
            except Exception as e:
                print(model, kname, '—', str(e)[:110])
        if done:
            break
    if not done:
        print('не вышло', name)
