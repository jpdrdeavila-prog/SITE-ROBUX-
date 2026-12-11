# Monta a página do estúdio (o "site") em forma de fluxo de agentes, leve, sem 3D.
#   python3 estudio/sala/montar_sala.py                       (lê status.json e grava sala.html)
#   python3 estudio/sala/montar_sala.py --ultimo-post 2026-12-11
# A data do último post fica em estudio/sala/ultimo_post.txt (atualize depois de cada postagem).
# A versão antiga, com o escritório 3D, está em montar_sala_3d.py.
import json, os, sys
AQUI = os.path.dirname(os.path.abspath(__file__))
arg = lambda k, d=None: sys.argv[sys.argv.index(k) + 1] if k in sys.argv else d
arq_post = os.path.join(AQUI, 'ultimo_post.txt')
if arg('--ultimo-post'): open(arq_post, 'w').write(arg('--ultimo-post') + '\n')
ultimo = open(arq_post).read().strip() if os.path.exists(arq_post) else None
caminho = arg('--status', os.path.join(AQUI, 'status.json'))
exec_ = json.load(open(caminho)) if os.path.exists(caminho) else None
dados = json.dumps({'exec': exec_, 'ultimoPost': ultimo}, ensure_ascii=False).replace('</', '<\\/')
s = open(os.path.join(AQUI, 'fluxo.html')).read()
s = s.replace('<script>\n{', f'<script>window.ESTUDIO = {dados};</script>\n<script>\n{{', 1)
saida = arg('--saida', os.path.join(AQUI, 'sala.html'))
open(saida, 'w').write(s)
print('ok ->', saida, len(s), 'bytes')
