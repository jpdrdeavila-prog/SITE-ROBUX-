#!/usr/bin/env python3
# Atualiza o estado do vídeo do dia que o escritório mostra (estudio/sala/status.json).
#   status.py novo "título ou tema"            começa um vídeo (zera as etapas)
#   status.py etapa <etapa> <status>           status: esperando | rodando | ok | aguardando | manual
#   status.py fala <agente> "texto"            o que o agente disse (aparece no notebook e no cartão dele)
#   status.py titulo "título do roteiro"
#   status.py pronto                           vídeo entregue: todos ok + festa
# agentes: olheiro pesquisador checador roteirista revisor diretor redator
# etapas: referencias pauta checagem roteiro revisao cenas voz sync render legenda aprovacao publicar
import json, os, sys, datetime
ARQ = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'status.json')
ETAPAS = ['referencias', 'pauta', 'checagem', 'roteiro', 'revisao', 'cenas', 'voz', 'sync', 'render', 'legenda', 'aprovacao', 'publicar']
ler = lambda: json.load(open(ARQ)) if os.path.exists(ARQ) else None
def gravar(e): json.dump(e, open(ARQ, 'w'), ensure_ascii=False, indent=1)
cmd, *a = sys.argv[1:]
if cmd == 'novo':
    e = {'id': datetime.date.today().isoformat(), 'status': 'rodando', 'ideia': a[0], 'dados': {'roteiro': {'titulo': a[0]}},
         'etapas': {k: {'status': 'esperando'} for k in ETAPAS}, 'conversa': []}
else:
    e = ler()
    if cmd == 'etapa':
        for k in ETAPAS[:ETAPAS.index(a[0])]:
            if e['etapas'][k]['status'] in ('esperando', 'rodando'): e['etapas'][k]['status'] = 'ok'
        e['etapas'][a[0]]['status'] = a[1]
        e['status'] = {'aguardando': 'aguardando voz' if a[0] == 'voz' else 'aguardando você', 'manual': 'pronto para postar'}.get(a[1], 'rodando')
    elif cmd == 'fala': e['conversa'].append({'agente': a[0], 'texto': a[1]})
    elif cmd == 'titulo': e['dados']['roteiro']['titulo'] = a[0]
    elif cmd == 'pronto':
        for k in ETAPAS: e['etapas'][k]['status'] = 'ok'
        e['etapas']['publicar']['status'] = 'manual'; e['dados']['entregue'] = True; e['status'] = 'pronto para postar'
gravar(e); print('status:', e['status'], '|', ' '.join(f"{k}:{v['status']}" for k, v in e['etapas'].items()))
