# Estúdio Estéreo: o piloto automático dos vídeos

Um site estilo n8n onde uma equipe de agentes do Claude faz o vídeo do dia sozinha e conversa entre si para acertar:

```
Olheiro (estuda outros perfis) ──► Pesquisador ──► Checador ──► Roteirista ──► Revisor
 (web)          (web)                         │
                                              ▼
Render MP4 ◄── Sincronizar ◄── Voz ◄──── Diretor de cenas (motor 3D)
   │
   ▼
Redator (legenda + fontes) ──► chega PRONTO no seu WhatsApp (vídeo + legenda + fontes) ──► você posta
                               (ou, se preferir: aprovação no painel ──► posta sozinho no Instagram)

Todo dia à noite: Analista lê as métricas → relatório → recado para o Pesquisador do dia seguinte
```

Como eles conversam:
- O **Checador** confere cada fato na web. Se achar erro, devolve ao **Pesquisador**, que corrige. Até 3 rodadas.
- O **Revisor** dá nota ao roteiro. Abaixo de 8, o **Roteirista** reescreve. Até 3 rodadas.
- O **motor 3D** testa o arquivo do **Diretor**. Se der erro, o Diretor recebe o erro e corrige. Até 3 tentativas.
- O **Analista** manda um recado para o Pesquisador com o que funcionou nas métricas.

No painel tem um **escritório animado**: cada agente é um bonequinho na sua mesa, digitando rápido quando está trabalhando, com a tela cheia de código. A cada 9 segundos um deles toma café, um depois do outro. Quem terminou ganha um ✓ e quem precisa de você levanta a mão.

Tudo aparece no painel: os nós acendem conforme cada etapa termina, e a aba "Conversa dos agentes" mostra quem falou o quê, com as fontes.

## O que você precisa configurar (página "Configurações" do painel)

| Chave | Para quê | Onde pegar | Obrigatória? |
|---|---|---|---|
| ANTHROPIC_API_KEY | os agentes (Claude) | console.anthropic.com → API Keys | **Sim** |
| ELEVENLABS_API_KEY + ELEVENLABS_VOICE_ID | voz automática | elevenlabs.io → Profile → API Key; o ID da voz fica em Voices → (sua voz) → ID | Não: sem elas, o painel pede o MP3 e você envia |
| INSTAGRAM_TOKEN + INSTAGRAM_USER_ID | postar e ler métricas | Meta for Developers (passo a passo abaixo) | Não: sem eles, você baixa o MP4 e posta pelo app |
| PUBLIC_BASE_URL | o Instagram baixa o vídeo deste endereço | o domínio do seu servidor (ex.: https://estudio.seudominio.com) | Só para postar automático |
| WHATSAPP_TOKEN + WHATSAPP_PHONE_ID + WHATSAPP_PARA | receber o vídeo pronto, a legenda e as fontes no WhatsApp | Meta for Developers → app → produto WhatsApp (passo a passo abaixo) | Não: sem eles, você baixa no painel |
| TELEGRAM_BOT_TOKEN + TELEGRAM_CHAT_ID | avisos no celular (aprovar, erro, relatório) | fale com @BotFather no Telegram | Não |
| PAINEL_SENHA | protege o painel (usuário: qualquer um, senha: esta) | você inventa | **Sim** se o painel estiver na internet |

As chaves ficam só no arquivo `.env` do servidor. Elas nunca aparecem na tela nem vão para o GitHub.

Depois de salvar, clique em **Testar conexões**: aparece ✅ ou ❌ para Claude, ElevenLabs, Instagram e Telegram.

### Instagram (token da Graph API)
1. A conta @estereoludico_ precisa ser **Profissional (Criador ou Empresa)** e estar ligada a uma **Página do Facebook**.
2. Em developers.facebook.com, crie um app do tipo "Empresa" e adicione o produto **Instagram** (API do Instagram com login do Facebook).
3. Gere um token com as permissões `instagram_basic`, `instagram_content_publish`, `instagram_manage_comments`, `instagram_manage_insights`, `pages_show_list`, `pages_read_engagement`.
4. Troque pelo token de **longa duração** (60 dias). Renove antes de vencer.
5. O `INSTAGRAM_USER_ID` é o ID da conta do Instagram (aparece no Explorador da Graph API em `me/accounts?fields=instagram_business_account`).

Observação: a música da biblioteca do Instagram **não** pode ser colocada pela API. Se quiser música do Instagram, deixe a aprovação ligada e poste pelo app.

### WhatsApp (API oficial da Meta)
1. Em developers.facebook.com, no mesmo app do Instagram (ou num novo), adicione o produto **WhatsApp**.
2. A Meta dá um número de teste. Copie o **ID do número de telefone** (WHATSAPP_PHONE_ID) e gere um **token permanente** (usuário do sistema no Gerenciador de Negócios) para WHATSAPP_TOKEN.
3. Cadastre o seu celular como destinatário e coloque em WHATSAPP_PARA (ex.: 5511999998888).
4. Importante: o WhatsApp só deixa a empresa mandar mensagem livre se você falou com aquele número nas últimas 24 h. Mande um "oi" para o número do bot uma vez por dia (de manhã), ou crie um modelo de mensagem aprovado pela Meta.
5. O vídeo chega direto se o PUBLIC_BASE_URL estiver configurado. Acima de 15 MB, o Estúdio faz uma cópia mais leve sozinho.

### Olheiro (perfis de referência)
Em Configurações, liste os perfis que ele deve estudar (sem @). Com o token do Instagram, ele lê os posts recentes, as curtidas e os comentários de contas profissionais públicas pela API oficial. Sem token, ele pesquisa na web. Ele só estuda tema e formato: nada de copiar texto ou vídeo de ninguém.

## Onde rodar

O render do vídeo 3D é pesado (cerca de 15 a 20 min para 70 s com 3 processos).

**Recomendado: Railway (no ar em uns 10 minutos, sem mexer em servidor)**
1. Crie uma conta em railway.com e assine o plano Hobby (cerca de US$ 5/mês + o uso; o render pede uns 4 GB de RAM).
2. **New Project → Deploy from GitHub repo →** escolha `SITE-ROBUX-` e o branch `claude/video-editing-analysis-fhcbir`. O arquivo `railway.json` já diz para usar o `estudio/Dockerfile`.
3. No serviço criado, abra **Settings → Volumes → Add Volume** e monte em `/app/estudio/dados` (é onde ficam as chaves, os vídeos e o histórico; sem isso tudo some a cada atualização).
4. Em **Variables**, crie só `PAINEL_SENHA` (a senha do site). As outras chaves você coloca depois pela página Configurações do próprio site.
5. Em **Settings → Networking → Generate Domain**. Abra o endereço gerado (algo como `https://estudio-xxxx.up.railway.app`), entre com a senha e vá em ⚙ Configurações:
   - cole a chave do Claude e a da ElevenLabs;
   - em "Endereço público do painel", cole esse mesmo endereço do Railway;
   - preencha o WhatsApp (e o Instagram, se quiser postar sozinho);
   - clique em **Testar conexões** e depois em **Rodar fluxo** para o primeiro vídeo.
6. Ligue a agenda em Configurações para ele trabalhar sozinho todo dia.

Outras duas opções:

**A) Servidor na nuvem (recomendado, roda mesmo com o seu computador desligado)**
Uma VPS Linux com 4 vCPUs e 8 GB de RAM e Docker instalado. Na pasta do repositório:
```bash
mkdir -p estudio/dados && cp estudio/.env.example estudio/dados/.env   # ou preencha depois pelo painel
docker compose -f estudio/docker-compose.yml up -d --build
```
Abra `http://IP-DO-SERVIDOR:3000`. Para postar automático, aponte um domínio com HTTPS para ele (ex.: Caddy ou Cloudflare) e coloque esse endereço em PUBLIC_BASE_URL.

**B) No seu computador**
Precisa de Node 20+ e ffmpeg instalados. Na pasta `estudio`:
```bash
npm install
npx playwright install chromium
npm start
```
Abra http://localhost:3000. Ele só trabalha enquanto o computador estiver ligado. Para postar automático daqui, use um túnel (ex.: Cloudflare Tunnel) e coloque o endereço em PUBLIC_BASE_URL.

## Usando no dia a dia

- **Rodar agora**: aba Fluxo → escreva a ideia (ou deixe vazio para o Pesquisador escolher) → escolha o estilo → ▶ Rodar fluxo.
- **Piloto automático**: Configurações → ligue a agenda. Padrão: começa às 09:00, posta às 18:00, relatório às 21:30 (horário de Brasília). Estilos em rodízio A → B → C.
- **Aprovar**: quando o vídeo fica pronto, aparece o player, a legenda e o botão ✅ Aprovar. Aprovado antes das 18:00, ele espera e posta no horário.
- **Corrigir**: clique em qualquer nó → "Refazer a partir daqui" (ex.: refazer só as cenas, ou só a legenda).
- **Fila de ideias**: escreva ideias suas (uma por linha) em Configurações, ou clique "+ fila" nas ideias do relatório. Elas passam na frente da pesquisa.
- **Gasto**: cada execução mostra o gasto estimado em dólar. Para gastar menos, troque o "Modelo dos revisores" para `claude-sonnet-5-5`.

## Testar sem gastar nada
```bash
npm run simular
```
Os agentes respondem com textos de teste e o resto (motor 3D, sincronização, render, painel) roda de verdade.

## Segurança
- Deixe **"Esperar minha aprovação"** ligado: nada vai para o Instagram sem você ver.
- Use PAINEL_SENHA se o painel estiver na internet.
- O link público do vídeo tem uma chave aleatória; só o MP4 aprovado fica acessível por ele.
