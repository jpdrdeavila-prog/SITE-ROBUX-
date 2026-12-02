# Rotina diária automática (o vídeo do dia, feito pelo próprio Claude)

Esta rotina roda sozinha todo dia (tarefa agendada) e também quando o João pedir "faz o vídeo do dia".
Quem faz tudo é o Claude desta sessão, com as ferramentas dele (busca na web, motor 3D, ffmpeg). Nenhuma outra IA nem API de IA é usada.

O escritório (o "site") é o Artifact https://claude.ai/artifact/AUGLGruKVpkC1SQbZvoUcZ.
Ele mostra ao vivo o que está acontecendo: a cada etapa, atualize o status e republique.

## Como atualizar o escritório (a cada etapa)
```bash
python3 estudio/sala/status.py etapa <etapa> rodando        # ou ok / aguardando / manual
python3 estudio/sala/status.py fala <agente> "o que ele fez"  # aparece no notebook dele
python3 estudio/sala/montar_sala.py                           # gera estudio/sala/sala.html
```
Depois publique `estudio/sala/sala.html` com a ferramenta Artifact passando `url` = o link acima (mesmo link sempre).
Etapas: referencias pauta checagem roteiro revisao cenas voz sync render legenda aprovacao publicar.
Agentes: olheiro pesquisador checador roteirista revisor diretor redator.
Republique no começo, depois de pauta, checagem, roteiro, cenas, render e no fim (não precisa a cada comando).

## Passo a passo
0. **Começo.** `git pull` no branch de trabalho. Leia `estudio/historico.md` (temas já feitos: não repetir).
   Estilo do dia: rodízio A → B → C (o próximo depois do último do histórico).
   `python3 estudio/sala/status.py novo "Vídeo do dia (pesquisando o tema)"`, monte e publique.
1. **Olheiro (referencias).** Busque na web o que está em alta HOJE no Brasil ligado a dinheiro/bolso/direitos/golpes
   (notícias dos últimos 3 dias, perfis de educação financeira). Escolha 3 temas candidatos. Fala do olheiro com os 3.
2. **Pesquisador (pauta).** Escolha o melhor tema (mexe no bolso, tem data, cabe num dos 8 formatos de `formatos.md`).
   Pesquise 8 a 15 fatos com número, fonte, data e link. Prefira fonte primária (governo, Diário Oficial, Receita, Caixa, INSS, BC).
3. **Checador (checagem).** Confira CADA número em uma segunda fonte. Procure data adiada, valor desatualizado, boato.
   Fato sem confirmação sai. Registre na fala o que foi corrigido.
4. **Roteirista (roteiro).** Siga `roteiro.md` + `formatos.md` + o estilo do dia: 60 a 75 s, 1ª frase com choque concreto,
   4ª fala "Vem que eu te explico de forma estérea.", uma informação por fala, "Traduzindo:" perto do fim,
   CTA duplo no fim ("Manda pra quem ..." e "Comenta *ESTÉREO*.").
   **Revisor (revisao):** releia como editor, dê nota de 0 a 10; abaixo de 8, reescreva. `status.py titulo "<título>"`.
5. **Diretor 3D (cenas).** Escreva `videos/<slug>.js` no padrão de `motor.md` e do estilo do dia (use os vídeos prontos em `videos/` como modelo de nível).
   Rode `node scripts/shot.js videos/<slug>.js --rapido`, OLHE a folha de contato e corrija enquadramento, texto cortado, objeto vazio.
6. **Voz (voz).** Narração = as falas com números e siglas por extenso (regras em `roteiro.md`).
   Gere na ElevenLabs (a chave é injetada pelo ambiente; mande `xi-api-key: proxy-injected`):
   - ache a voz: `GET https://api.elevenlabs.io/v1/voices`, use a que tem "Lauren" no nome (se não houver, a primeira da lista);
   - `POST https://api.elevenlabs.io/v1/text-to-speech/<voice_id>?output_format=mp3_44100_128` com
     `{"text": ..., "model_id": "eleven_multilingual_v2", "voice_settings": {"stability": 0.5, "similarity_boost": 0.75}}` → `videos/<slug>.mp3`.
   - Se der 401/403 ou faltar crédito: `status.py etapa voz aguardando`, publique, mande ao João (SendUserFile/mensagem, status proactive)
     o texto da narração pedindo o MP3, e pare aqui. Quando ele mandar, continue do passo 7.
7. **Sincronizar (sync).** `node scripts/sync.js videos/<slug>.js videos/<slug>.mp3` (confira os cortes no log).
8. **Render (render).** `node scripts/render.js videos/<slug>.js --voz videos/<slug>.mp3 --jobs 3 --out <raiz>/<slug>.mp4` (rode em segundo plano; ~15–20 min).
9. **Redator (legenda).** Escreva `<raiz>/<slug>-post.md` no padrão fixo (igual aos posts prontos na raiz): legenda + 5 hashtags no fim + 1º comentário com as fontes.
10. **Entrega (publicar).** `git add` do .js, do -post.md e do .mp4; commit e push.
    Mande ao João com SendUserFile (status `proactive`): o MP4 e o -post.md, com a legenda no texto da mensagem para ele copiar.
    `python3 estudio/sala/status.py pronto`, monte e publique (vira festa no escritório).
    Acrescente a linha em `estudio/historico.md`: `AAAA-MM-DD | tema | estilo | arquivo`.

## Regras que não mudam
- Nunca inventar número. Sem fonte, a frase sai. Neutralidade política.
- Não copiar texto/imagem de outros criadores; cena de vídeo viral é recriada em 3D.
- Não postar no Instagram por conta própria: quem posta é o João (ele escolhe a música no app).
- Se algo quebrar, avise o João com o motivo e o que falta, em linguagem simples.
