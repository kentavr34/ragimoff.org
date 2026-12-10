"""Семейная терапия — новая картина шапки (слово Кенана 10.12.2026: «замени фото на семейной терапии — те что я отправил
не используй — другое генерируй»). DashScope wan2.7-image, только бесплатные квоты: при ответе об исчерпании квоты
или долге — следующий ключ, платное не трогаем. Запуск на сервере 45.67.216.36 (ключи в /opt/claudia/.env, не печатаются):
python3 gen_family_1012.py  ->  /tmp/fam_art/<имя>.png"""
import os, sys, requests

ENV = {}
for line in open('/opt/claudia/.env', encoding='utf-8', errors='ignore'):
    if '=' in line and not line.lstrip().startswith('#'):
        k, v = line.strip().split('=', 1)
        ENV[k] = v.strip().strip('"').strip("'")
KEYS = [(k, ENV[k]) for k in ('DASHSCOPE_KEY_2', 'DASHSCOPE_KEY_3', 'DASHSCOPE_KEY_GTC', 'DASHSCOPE_KEY_RPM') if ENV.get(k)]
BASE = 'https://dashscope-intl.aliyuncs.com/api/v1'
OUT = '/tmp/fam_art'
os.makedirs(OUT, exist_ok=True)
NEG = ('text, letters, typography, numbers, watermark, logo, signature, frame, border, blurry, deformed faces, extra fingers, '
       'distorted hands, cartoon, illustration, 3d render, low quality, oversaturated, stock photo cliche, sad, crying')
STYLE = (' Documentary photograph, natural warm window light, shallow depth of field, 35mm lens, soft film grain, '
         'muted warm palette of ivory, walnut and deep navy, calm and trustworthy atmosphere, realistic people, '
         'no text, no letters, no watermark.')
ART = {
    'fam-a': ('A family therapy session in a bright cozy psychologist office: a mother, a father and their ten-year-old son sit together '
              'on a soft sofa, the boy between the parents, the father gently resting a hand on the son\'s shoulder, all three listening '
              'and slightly smiling toward a female psychologist seen from behind in the foreground armchair with a notebook on her knee; '
              'bookshelves and a green plant in the background.'),
    'fam-b': ('A warm moment in a family psychologist office: a mother and her teenage daughter sitting side by side on a sofa, '
              'the daughter leaning her head on the mother\'s shoulder, the father sitting close beside them and smiling, '
              'a psychologist\'s armchair and a small round table with a glass of water in the foreground, soft daylight from a tall window.'),
    'fam-c': ('Parents and a young child building a small wooden block tower together on a low table in a therapy playroom, '
              'a psychologist kneeling nearby watching with a kind expression, warm daylight, plants and shelves with toys in the background.'),
}


def generate(key, prompt, size):
    r = requests.post(BASE + '/services/aigc/multimodal-generation/generation',
                      headers={'Authorization': 'Bearer ' + key, 'Content-Type': 'application/json'},
                      json={'model': 'wan2.7-image', 'input': {'messages': [{'role': 'user', 'content': [{'text': prompt + STYLE}]}]},
                            'parameters': {'negative_prompt': NEG, 'size': size, 'n': 1, 'prompt_extend': False, 'watermark': False}},
                      timeout=300)
    j = r.json()
    if r.status_code != 200:
        raise RuntimeError(str(j.get('code')) + ': ' + str(j.get('message'))[:200])
    for c in j['output']['choices'][0]['message']['content']:
        if c.get('image'):
            return c['image']
    raise RuntimeError('no image')


STOP = ('Arrearage', 'FreeTierOnly', 'Unpurchased', 'Quota', 'quota', 'InvalidApiKey', 'AccessDenied')
for name in (sys.argv[1:] or list(ART)):
    fn = '%s/%s.png' % (OUT, name)
    if os.path.exists(fn):
        print('есть', name); continue
    done = False
    for kname, key in KEYS:
        try:
            url = generate(key, ART[name], '1024*1536')
            open(fn, 'wb').write(requests.get(url, timeout=300).content)
            print('готово', name, kname); done = True; break
        except Exception as e:
            err = str(e)
            print('ключ', kname, '—', err[:120])
            if not any(s in err for s in STOP):
                break
    if not done:
        print('не вышло', name)
