# Monta a página do escritório (o "site") para publicar como Artifact.
#   python3 estudio/sala/montar_sala.py --status estudio/sala/status.json --saida estudio/sala/sala.html   (ao vivo: mostra o vídeo do dia)
#   python3 estudio/sala/montar_sala.py --demo --saida estudio/sala/demo.html                             (demonstração em loop)
import json, os, sys
AQUI = os.path.dirname(os.path.abspath(__file__)); PUB = os.path.join(AQUI, '..', 'public')
arg = lambda k, d=None: sys.argv[sys.argv.index(k) + 1] if k in sys.argv else d
DEMO = '--demo' in sys.argv
s = open(os.path.join(PUB, 'index.html')).read()
mod = open(os.path.join(PUB, 'escritorio3d.js')).read()
mod = mod.split("import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';", 1)[1]
mod = mod.replace("export function criarEscritorio", "function criarEscritorio")

# o documento é embrulhado na publicação: tira doctype/html/head/body
s = s.split('<head>', 1)[1].replace('</head>', '').replace('<body>', '').replace('</body>', '').replace('</html>', '')
s = s.replace('<meta charset="utf-8">\n', '').replace('<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n', '')
s = s.replace('<title>Estúdio Estéreo</title>', '<title>Estúdio Estéreo</title>\n<meta name="claude:viewport-fit-sides" content="cover">')
s = s.replace('{"imports":{"three":"/engine/lib/three.module.min.js","three/addons/geometries/":"/engine/lib/","three/addons/postprocessing/":"/engine/lib/postprocessing/"}}',
              '{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js","three/addons/":"https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/"}}')
s = s.replace("import { criarEscritorio } from '/escritorio3d.js';",
              "import * as THREE from 'three';\nimport { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';\n" + mod)
# na demonstração não há painel: tira a engrenagem e os links
s = s.replace('<a class="icone" href="/painel.html" id="engrenagem" title="Configurações e histórico" aria-label="Configurações e histórico">⚙</a>',
              '<span class="icone" title="Demonstração" aria-label="Demonstração" style="width:auto;padding:0 12px;font:700 12px Inter,system-ui,sans-serif">DEMO</span>' if DEMO else
              '<span class="icone" title="Ao vivo" aria-label="Ao vivo" style="width:auto;padding:0 12px;font:700 12px Inter,system-ui,sans-serif;color:#ff5a5f">● AO VIVO</span>')
s = s.replace("av.hidden = !pedido; if (pedido) { av.textContent = pedido[0]; av.href = pedido[1]; }",
              "av.hidden = !pedido; if (pedido) { av.textContent = pedido[0]; av.removeAttribute('href'); }")

ETAPAS = ['referencias', 'pauta', 'checagem', 'roteiro', 'revisao', 'cenas', 'voz', 'sync', 'render', 'legenda', 'aprovacao', 'publicar']
MESAS = [
    {'id': 'olheiro', 'nome': 'Olheiro', 'etapas': ['referencias']},
    {'id': 'pesquisador', 'nome': 'Pesquisador', 'etapas': ['pauta']},
    {'id': 'checador', 'nome': 'Checador', 'etapas': ['checagem']},
    {'id': 'roteirista', 'nome': 'Roteirista', 'etapas': ['roteiro', 'revisao']},
    {'id': 'diretor', 'nome': 'Diretor 3D', 'etapas': ['cenas', 'voz', 'sync', 'render']},
    {'id': 'redator', 'nome': 'Redator', 'etapas': ['legenda', 'aprovacao', 'publicar']},
]
# [etapa, agente, fala, segundos nessa etapa]
PASSOS = [
    ['referencias', 'olheiro', 'Estudei os últimos posts dos perfis de referência:\n• Temas de dinheiro com data marcada tiveram 3x mais comentários\n• Gancho com número na 1ª frase segura mais\nRecado pro Pesquisador: o 13º está quente esta semana.', 6],
    ['pauta', 'pesquisador', 'Pesquisei 9 fontes. Tema do dia: 13º salário.\n• 1ª parcela até 30/11, sem descontos\n• 2ª parcela até 18/12 (o dia 20 cai num domingo)\n• Quem ganha até R$ 5 mil não paga IR, inclusive no 13º', 7],
    ['checagem', 'checador', '❌ 1ª rodada: a isenção de IR vale a partir de 2026, não de 2025. Corrija.\n✅ 2ª rodada: aprovado. 10 fatos confirmados com fonte.', 7],
    ['roteiro', 'roteirista', 'Roteiro com 20 falas (~68 s). Começa assim:\n"Na segunda cai a primeira parcela do 13º. E esse ano a segunda pode vir maior. Sabe por quê?"', 6],
    ['revisao', 'revisor', 'Nota 7 → pedi para avisar que R$ 4 mil é só exemplo.\nVersão 2: nota 9. Aprovado.', 5],
    ['cenas', 'diretor', 'Cenas 3D prontas no estilo Palco amarelo: calendário, holerite, envelope do 13º e placas de INSS e IR. O motor rodou sem erro.', 7],
    ['voz', None, '', 4], ['sync', None, '', 3],
    ['render', 'diretor', 'Vídeo renderizado: 2.040 quadros, 1080×1920.', 6],
    ['legenda', 'redator', 'Legenda pronta, com as fontes no 1º comentário e 5 hashtags.', 5],
    ['aprovacao', None, '', 2],
    ['publicar', 'redator', '📲 Mandei no app do Claude: o vídeo, a legenda para copiar e as fontes. É só postar.', 4],
]
demo = """
<script>
// Demonstração: simula a equipe trabalhando no vídeo do dia, em loop.
window.FONTE_DEMO = {
  async iniciar(aoMudar) {
    const ETAPAS = __ETAPAS__, PASSOS = __PASSOS__;
    let i = 0, exec;
    const novo = () => ({ id: 'demo', status: 'rodando', ideia: '13º salário: a 2ª parcela pode vir maior', dados: { roteiro: { titulo: '13º salário: a 2ª parcela pode vir maior' } },
      etapas: Object.fromEntries(ETAPAS.map(id => [id, { status: 'esperando' }])), conversa: [] });
    exec = novo();
    const passo = () => {
      if (i >= PASSOS.length) { exec = novo(); i = 0; aoMudar(exec); return setTimeout(passo, 1500); }
      const [id, agente, fala, seg] = PASSOS[i];
      ETAPAS.slice(0, ETAPAS.indexOf(id)).forEach(e => (exec.etapas[e].status = 'ok'));
      exec.etapas[id].status = 'rodando';
      if (agente) exec.conversa.push({ agente, texto: fala });
      i++;
      if (i === PASSOS.length) { // último passo: fica "pronto para postar" por um tempo
        setTimeout(() => { ETAPAS.forEach(e => (exec.etapas[e].status = 'ok')); exec.etapas.publicar.status = 'manual'; exec.dados.entregue = true; exec.status = 'pronto para postar'; aoMudar(exec); setTimeout(passo, 20000); }, seg * 1000);
      } else setTimeout(passo, seg * 1000);
      aoMudar(exec);
    };
    setTimeout(passo, 1200);
    return { mesas: __MESAS__, exec };
  },
};
</script>
""".replace('__ETAPAS__', json.dumps(ETAPAS)).replace('__PASSOS__', json.dumps(PASSOS, ensure_ascii=False)).replace('__MESAS__', json.dumps(MESAS, ensure_ascii=False))
ao_vivo = """
<script>
// Ao vivo: o estado do vídeo do dia, gravado pela rotina diária a cada etapa
window.FONTE_DEMO = { async iniciar() { return { mesas: __MESAS__, exec: __EXEC__ }; } };
</script>
"""
if not DEMO:
    caminho = arg('--status', os.path.join(AQUI, 'status.json'))
    exec_ = json.load(open(caminho)) if os.path.exists(caminho) else None
    demo = ao_vivo.replace('__MESAS__', json.dumps(MESAS, ensure_ascii=False)).replace('__EXEC__', json.dumps(exec_, ensure_ascii=False))
s = s.replace('<script type="importmap">', demo + '<script type="importmap">', 1)
saida = arg('--saida', os.path.join(AQUI, 'demo.html' if DEMO else 'sala.html'))
open(saida, 'w').write(s.strip() + '\n')
print('ok ->', saida, len(s), 'bytes')
