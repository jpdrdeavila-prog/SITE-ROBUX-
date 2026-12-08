# 🤖 Bot de Reuniões da JG Shop — Guia para leigos

Este bot fica ligado no seu PC e, toda vez que tiver reunião na planilha,
manda **2 avisos** no grupo **Seller** do WhatsApp: **10 minutos antes** e **5 minutos antes**.

Ele **não** lê nem responde mensagens e **só** escreve no grupo "Seller".
Tudo roda no seu computador: sem serviço pago, sem nuvem.

---

## 📖 Mini-dicionário (termos que aparecem aqui)

| Termo | O que significa |
|---|---|
| **Node.js** | Programa que "roda" o bot (é o motor dele). Gratuito. |
| **npm** | Instalador que vem junto com o Node.js. Baixa as peças que o bot usa. |
| **Terminal / Prompt de Comando** | Aquela janela preta onde se digitam comandos. |
| **Pasta do projeto** | A pasta `bot-whatsapp-jgshop` com os arquivos do bot. |
| **QR Code** | O quadradinho que o celular lê para conectar o WhatsApp no PC. |
| **Sessão** | O "login salvo". Depois da 1ª vez, não precisa ler o QR de novo. |
| **CSV** | Planilha simples que o Excel abre. Aqui as colunas são separadas por `;`. |

---

## Passo 1 — Instalar o Node.js (só uma vez)

1. Acesse **https://nodejs.org**
2. Clique no botão verde **LTS** (versão recomendada) e baixe.
3. Abra o arquivo baixado e vá clicando em **Next / Avançar** até **Install / Instalar**. Pode deixar tudo como já vem marcado.
4. Para conferir: aperte a tecla **Windows**, digite `cmd` e aperte **Enter**. Na janela preta, cole:

```bash
node -v
```

Se aparecer algo como `v22.x.x`, deu certo. ✅

---

## Passo 2 — Colocar a pasta do bot no PC

1. Copie a pasta **`bot-whatsapp-jgshop`** inteira para um lugar fácil, por exemplo `C:\bot-jgshop`.
2. Dentro dela devem estar: `bot.js`, `package.json`, `reunioes.csv`, `iniciar.bat`, `testar.bat` e este `LEIA-ME.md`.

> 💡 Evite pastas dentro do OneDrive: a sincronização pode atrapalhar o login salvo.

---

## Passo 3 — Instalar o projeto (só uma vez)

1. Abra a pasta `C:\bot-jgshop` no Explorador de Arquivos.
2. Clique na **barra de endereço** lá em cima, apague o que estiver escrito, digite `cmd` e aperte **Enter**. Abre a janela preta já dentro da pasta.
3. Cole este comando e aperte **Enter**:

```bash
npm install
```

Vai demorar alguns minutos (ele baixa um navegador escondido que o bot usa para abrir o WhatsApp Web). Espere até voltar a aparecer o cursor piscando.

> O `iniciar.bat` também faz isso sozinho na primeira vez, se você esquecer.

---

## Passo 4 — Colocar o link do Google Meet na planilha

1. Clique com o botão direito em **`reunioes.csv`** > **Abrir com** > **Excel**.
2. Na coluna **link**, troque `COLE-AQUI-O-LINK-DO-MEET` pelo link da reunião, por exemplo `https://meet.google.com/abc-defg-hij`.
3. Salve com **Ctrl + S**. Se o Excel perguntar sobre o formato, escolha **Manter o formato atual** / **Sim**.
4. **Feche o Excel** (com o arquivo aberto, às vezes o bot não consegue ler).

### Como preencher cada coluna

| Coluna | O que colocar | Exemplo |
|---|---|---|
| tipo | `semanal` (toda semana) ou `unica` (um dia só) | `semanal` |
| data_ou_dia | Se semanal: dia da semana. Se unica: a data | `quarta` ou `25/12/2026` |
| hora | Horário da reunião | `07:30` |
| assunto | Título da reunião | `Reunião Seller` |
| pauta | Itens separados por `\|` (tecla Shift + `\`) | `Vendas\|Estoque\|Ações` |
| link | Link do Google Meet (tem que começar com `https://meet.google.com/`) | `https://meet.google.com/abc-defg-hij` |

Dias aceitos: `segunda, terca, quarta, quinta, sexta, sabado, domingo` (com ou sem acento).

- Linhas vazias ou incompletas são **ignoradas** (o bot avisa no terminal, mas não trava).
- Se o link **não** começar com `https://meet.google.com/`, aparece um aviso ⚠ no terminal e **aquela reunião não é avisada** no grupo (para não mandar link quebrado).
- Pode editar a planilha **com o bot ligado**: ele relê a cada minuto.

Para conferir se a planilha está certa **sem usar o WhatsApp**, na janela preta dentro da pasta:

```bash
npm run verificar
```

---

## Passo 5 — Ligar o bot e ler o QR Code (só na 1ª vez)

1. Dê **dois cliques** em **`iniciar.bat`**.
2. Vai aparecer um **QR Code** na janela preta.
3. No celular: abra o WhatsApp > **⋮ (Android)** ou **Configurações (iPhone)** > **Aparelhos conectados** > **Conectar um aparelho** > aponte a câmera para o QR Code.
   - Se o QR ficar cortado, maximize a janela preta.
4. Quando aparecer **"🤖 Bot pronto!"** e **"✅ Grupo "Seller" encontrado."**, está funcionando.
5. **Deixe a janela aberta** (pode minimizar). Fechou a janela = bot desligado.

Da próxima vez, é só dar dois cliques no `iniciar.bat`: ele já entra sem QR Code (o login fica salvo na pasta `.wwebjs_auth`).

> ⚠ Se aparecer "não encontrei nenhum grupo chamado exatamente Seller": confira se o nome do grupo é **Seller** com S maiúsculo e sem espaço no final, e se esse WhatsApp está no grupo. O bot não trava: tenta de novo no próximo minuto.

---

## Passo 6 — Testar agora (manda a mensagem no grupo na hora)

1. **Feche** a janela do bot se ela estiver aberta (só pode rodar um por vez).
2. Dê dois cliques em **`testar.bat`**
   — ou, na janela preta dentro da pasta, cole:

```bash
npm run teste
```

Ele pega a **primeira reunião** da planilha e manda a mensagem ("Reunião em 10 minutos") no grupo **Seller**. Depois fecha sozinho.
Se o link ainda for `COLE-AQUI-O-LINK-DO-MEET`, o teste é **cancelado** com um aviso — coloque o link verdadeiro primeiro.

Depois do teste, ligue o bot de novo com o `iniciar.bat`.

---

## Passo 7 — Fazer o bot ligar sozinho quando o PC ligar

1. Clique com o botão direito no **`iniciar.bat`** > **Mostrar mais opções** (Windows 11) > **Criar atalho**.
2. Aperte as teclas **Windows + R**, digite o comando abaixo e aperte **Enter**:

```bash
shell:startup
```

3. Abre a pasta **Inicializar**. **Arraste o atalho** que você criou para dentro dela.

Pronto! Toda vez que você entrar no Windows, o bot liga sozinho. ✅

Dicas importantes:
- O PC precisa estar **ligado e com internet** nos horários dos avisos (quarta e sexta às 07:20 e 07:25).
- Configure o PC para **não hibernar/suspender**: Configurações > Sistema > Energia > "Suspender" = **Nunca** (quando ligado na tomada).
- O celular pode ficar longe e até sem bateria por um tempo; mas se ficar **mais de ~14 dias** sem abrir o WhatsApp no celular, o WhatsApp desconecta os aparelhos e será preciso ler o QR de novo.

---

## ❓ Problemas comuns

| Problema | Solução |
|---|---|
| Aparece QR Code toda vez | Não apague a pasta `.wwebjs_auth` e não deixe a pasta no OneDrive. |
| "Falha no login" | Apague a pasta `.wwebjs_auth` e ligue o bot de novo para ler o QR. |
| "Não consegui abrir o WhatsApp Web" | Provavelmente o bot já está aberto em outra janela. Feche e tente de novo. |
| Acentos estranhos na planilha | Salve de novo pelo Excel como "CSV UTF-8 (delimitado por vírgulas)" ou "CSV (separado por vírgulas)"; o bot entende os dois. |
| Aviso não chegou | Veja na janela preta se apareceu ⚠ (link inválido, grupo não encontrado, linha ignorada). |
| Quero reenviar um aviso já enviado | Os avisos enviados ficam em `avisos_enviados.json`. Apague a linha correspondente (ou o arquivo todo). |

Se o PC estava desligado na hora do aviso de 10 minutos e ligou, por exemplo, às 07:26, o bot **pula** o aviso de 10 min (para não dizer "10 minutos" errado) e manda só o de 5 min.
