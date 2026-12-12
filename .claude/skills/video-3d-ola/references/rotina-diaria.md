# Rotina diária automática (3 vídeos por dia + relatório, feitos pelo próprio Claude)

Roda sozinha (tarefas agendadas): 3 rodadas de vídeo por dia (10h47, 16h47, 19h47 de Brasília) e 1 relatório (22h47).
Também roda quando o João pedir "faz um vídeo agora" ou "manda o relatório".
O João autorizou postar sozinho no Instagram @estereoludico_ (mensagem de 02/12/2026).
Quem faz tudo é o Claude desta sessão, com as ferramentas dele (busca na web, motor 3D, ffmpeg). Nenhuma outra IA nem API de IA é usada.

O escritório (o "site") é o Artifact https://claude.ai/artifact/AUGLGruKVpkC1SQbZvoUcZ.
Ele mostra ao vivo o que está acontecendo: a cada etapa, atualize o status e republique.

## Como atualizar o escritório (a cada etapa)
```bash
python3 estudio/sala/status.py etapa <etapa> rodando        # ou ok / aguardando / manual
python3 estudio/sala/status.py fala <agente> "o que ele fez"  # aparece no notebook dele
python3 estudio/sala/montar_sala.py                           # gera estudio/sala/sala.html (Video Studio; depois de postar: --ultimo-post AAAA-MM-DD)
# publicar com files: as imagens cenas/*.jpg que o script lista ("cenas/x.jpg": "estudio/sala/cenas/x.jpg")
# PEDIDOS DO SITE: no começo de cada rodada, leia com ArtifactData (list, coleção "pedidos") o Artifact acima.
# Pedido com status "na fila" tem prioridade sobre o tema da pesquisa: faça esse vídeo (formato e estilo pedidos)
# e atualize o status do pedido ("fazendo", "travado: falta voz", "postado"). Ao começar, ponha o slug no status.json
# e gere 4 quadros em estudio/sala/cenas/<slug>-1..4.jpg; atualize prontos.json quando um vídeo ficar esperando.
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
   (notícias das últimas 24–72 h). Olhe também os concorrentes (perfis de explicação/educação financeira em Reels, ex.: os de
   `estudio/concorrentes.md`): quais temas e ganchos eles postaram nos últimos dias e o que viralizou. Modele o FORMATO e o TEMA
   (nunca copie texto, imagem ou vídeo). Leia o último relatório em `estudio/relatorios/` para repetir o que funcionou.
   Escolha 3 temas candidatos que ainda não estão em `estudio/historico.md` de hoje. Fala do olheiro com os 3.
2. **Pesquisador (pauta).** Escolha o melhor tema (mexe no bolso, tem data, cabe num dos 8 formatos de `formatos.md`).
   Pesquise 8 a 15 fatos com número, fonte, data e link. Prefira fonte primária (governo, Diário Oficial, Receita, Caixa, INSS, BC).
3. **Checador (checagem).** Confira CADA número em uma segunda fonte. Procure data adiada, valor desatualizado, boato.
   Fato sem confirmação sai. Registre na fala o que foi corrigido.
4. **Roteirista (roteiro).** Siga `roteiro.md` + `formatos.md` + o estilo do dia: 60 a 75 s, 1ª frase com choque concreto,
   4ª fala "Vem que eu te explico de forma estérea.", uma informação por fala, "Traduzindo:" perto do fim,
   CTA duplo no fim ("Manda pra quem ..." e "Comenta *ESTÉREO*.").
   **Revisor (revisao):** releia como editor, dê nota de 0 a 10; abaixo de 8, reescreva. `status.py titulo "<título>"`.
5. **Diretor 3D (cenas).** Escreva `videos/<slug>.js` no padrão de `motor.md` e do estilo do dia (use os vídeos prontos em `videos/` como modelo de nível).
   VARIEDADE (obrigatório): rode `node scripts/designer.js sugere` e use um `look:` novo (`designer.md`);
   3+ entradas e 2+ `anim` diferentes (`animador.md`); 2+ itens da biblioteca que não saíram nos últimos 5 vídeos
   (`node scripts/biblioteca.js busca <tema>`, `biblioteca.md`); a cada 2 vídeos, 1 formato interativo
   (quiz, timer, enquete, vs, mito). Diga no status qual look e qual formato foram usados.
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
10. **Postar (publicar).** `git add` do .js, do -post.md e do .mp4; commit e push (o MP4 precisa estar no GitHub para ter link público).
    Link público: `https://raw.githubusercontent.com/jpdrdeavila-prog/SITE-ROBUX-/claude/video-editing-analysis-fhcbir/<slug>.mp4`
    (confira com `curl -sI` que responde 200/206 antes de postar).
    Poste com Windsor `execute_action` connector `instagram`, account `17841475508898652`, action `create_video_post`:
    `video_url` = o link, `caption` = a legenda completa com as 5 hashtags no fim (máx. 2.200 caracteres), `share_to_feed` = true,
    `is_ai_generated` = true (o vídeo é animação feita por IA; transparência), `thumb_offset` = 1500 (capa com o gancho).
    Guarde o media_id que voltar. Depois `create_comment` no media_id com o 1º comentário (fontes).
    Se a postagem falhar, NÃO tente sem parar: mande o MP4 + legenda ao João para ele postar e diga o motivo.
    Mande ao João (SendUserFile, status `proactive`) o MP4 e o -post.md com "✅ Postado às HH:MM: <link>".
    `python3 estudio/sala/status.py pronto`, monte e publique (vira festa no escritório).
    Acrescente a linha em `estudio/historico.md`: `AAAA-MM-DD HH:MM | tema | estilo | arquivo | media_id`.

## Regras que não mudam
- Nunca inventar número. Sem fonte, a frase sai. Neutralidade política.
- Não copiar texto/imagem de outros criadores; cena de vídeo viral é recriada em 3D.
- Não postar no Instagram por conta própria: quem posta é o João (ele escolhe a música no app).
- Se algo quebrar, avise o João com o motivo e o que falta, em linguagem simples.

## Relatório diário (22h47)
1. Métricas: Windsor `get_fields` e `get_data` (connector `instagram`, account `17841475508898652`) dos Reels dos últimos 7 dias:
   views, reach, likes, comments, shares, saved, tempo médio assistido, pulos. Marque como **viral** o post com views ≥ 3× a mediana dos últimos 30 dias.
2. Concorrentes: busque na web o que os perfis de `estudio/concorrentes.md` postaram hoje e o que mais engajou (tema, gancho, formato, duração).
3. Escreva `estudio/relatorios/AAAA-MM-DD.md` em português simples: os 3 vídeos de hoje (com números), o melhor e o pior e por quê,
   o que os concorrentes fizeram, e 3 ideias/ajustes para amanhã (que a rotina de amanhã vai seguir). Commit e push.
4. Mande ao João (SendUserFile, status `proactive`) o relatório, com um resumo de 5 linhas no texto da mensagem.
   Se o WhatsApp estiver conectado no Zapier (app WhatsApp Notifications), mande o resumo também por lá.
   Grupo de WhatsApp não é possível pelos meios oficiais.
