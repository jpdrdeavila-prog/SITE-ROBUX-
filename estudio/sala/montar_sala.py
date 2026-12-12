# Monta a página do estúdio (o "site"): caixa de pedido, etapas com %, prévia das cenas, prontos e pedidos.
#   python3 estudio/sala/montar_sala.py                       (lê status.json e grava sala.html)
#   python3 estudio/sala/montar_sala.py --ultimo-post 2026-12-11
# Publicar: Artifact com files {"cenas/<arquivo>.jpg": "estudio/sala/cenas/<arquivo>.jpg"} (as imagens usadas).
# Fontes: status.json (vídeo atual; campo "slug" escolhe as cenas), prontos.json (vídeos esperando),
#         ultimo_post.txt (data do último post), cenas/<slug>-1..4.jpg (quadros da prévia).
# Os pedidos feitos na página ficam no banco do Artifact (coleção "pedidos"): leia com ArtifactData.
# Versões antigas: fluxo.html (caixas e linhas) e montar_sala_3d.py (escritório 3D).
import json, os, sys
AQUI = os.path.dirname(os.path.abspath(__file__))
arg = lambda k, d=None: sys.argv[sys.argv.index(k) + 1] if k in sys.argv else d
arq_post = os.path.join(AQUI, 'ultimo_post.txt')
if arg('--ultimo-post'): open(arq_post, 'w').write(arg('--ultimo-post') + '\n')
ultimo = open(arq_post).read().strip() if os.path.exists(arq_post) else None
caminho = arg('--status', os.path.join(AQUI, 'status.json'))
exec_ = json.load(open(caminho)) if os.path.exists(caminho) else None
cenas_dir = os.path.join(AQUI, 'cenas')
existe = lambda f: os.path.exists(os.path.join(cenas_dir, f))
slug = (exec_ or {}).get('slug')
cenas = [f'cenas/{slug}-{i}.jpg' for i in range(1, 5) if slug and existe(f'{slug}-{i}.jpg')]
prontos = json.load(open(os.path.join(AQUI, 'prontos.json'))) if os.path.exists(os.path.join(AQUI, 'prontos.json')) else []
for v in prontos:
    if existe(f"{v['slug']}-1.jpg"): v['capa'] = f"cenas/{v['slug']}-1.jpg"
dados = json.dumps({'exec': exec_, 'cenas': cenas, 'prontos': prontos, 'ultimoPost': ultimo}, ensure_ascii=False).replace('<', '\\u003c')
s = open(os.path.join(AQUI, 'estudio.html')).read()
s = s.replace('<script>\n{', f'<script>window.ESTUDIO = {dados};</script>\n<script>\n{{', 1)
saida = arg('--saida', os.path.join(AQUI, 'sala.html'))
open(saida, 'w').write(s)
usadas = sorted(set(cenas + [v['capa'] for v in prontos if 'capa' in v]))
print('ok ->', saida, len(s), 'bytes | imagens:', ' '.join(usadas))
