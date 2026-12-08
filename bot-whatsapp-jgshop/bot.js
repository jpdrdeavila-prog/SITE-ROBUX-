// =====================================================================
//  BOT DE REUNIÕES DA JG SHOP
//  Avisa o grupo "Seller" no WhatsApp 10 e 5 minutos antes de cada
//  reunião cadastrada na planilha reunioes.csv.
//
//  Como usar:
//    node bot.js              -> liga o bot (fica rodando)
//    node bot.js --teste      -> manda AGORA uma mensagem de teste no grupo
//    node bot.js --verificar  -> só confere a planilha (não usa o WhatsApp)
// =====================================================================

const fs = require('fs');
const path = require('path');

// ---------------- CONFIGURAÇÕES (pode mudar se quiser) ----------------
const NOME_DO_GRUPO = 'Seller';            // nome EXATO do grupo
const FUSO = 'America/Sao_Paulo';          // fuso horário usado em tudo
const AVISOS_MINUTOS = [10, 5];            // quantos minutos antes avisar
const INICIO_LINK = 'https://meet.google.com/';
const ARQ_PLANILHA = path.join(__dirname, 'reunioes.csv');
const ARQ_ENVIADOS = path.join(__dirname, 'avisos_enviados.json');
// ---------------------------------------------------------------------

const DIAS = {
  domingo: 0, segunda: 1, terca: 2, quarta: 3, quinta: 4, sexta: 5, sabado: 6,
};
const NOMES_DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];

// ---------- Utilidades de texto e horário ----------

function log(msg) {
  const agora = new Date().toLocaleString('pt-BR', { timeZone: FUSO });
  console.log(`[${agora}] ${msg}`);
}

// Tira acentos, espaços extras e deixa minúsculo ("Terça-feira" -> "terca")
function normalizar(txt) {
  return String(txt || '')
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .toLowerCase().replace(/-?feira/g, '').trim();
}

// Hora "agora" em São Paulo, devolvida como um "relógio de parede".
// Guardamos como se fosse UTC só para facilitar as contas de minutos.
function agoraEmSaoPaulo() {
  const partes = new Intl.DateTimeFormat('en-US', {
    timeZone: FUSO, year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
  }).formatToParts(new Date());
  const p = {};
  for (const { type, value } of partes) p[type] = Number(value);
  return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
}

function dataISO(ms) { return new Date(ms).toISOString().slice(0, 10); }           // 2026-12-09
function dataBR(ms) { const [a, m, d] = dataISO(ms).split('-'); return `${d}/${m}/${a}`; }

// ---------- Leitura da planilha ----------

// O Excel às vezes salva em UTF-8 e às vezes em "ANSI" (Windows-1252).
// Aqui tentamos os dois para os acentos não virarem símbolos estranhos.
function lerTextoDoArquivo(arquivo) {
  const bytes = fs.readFileSync(arquivo);
  let texto;
  try {
    texto = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    texto = new TextDecoder('windows-1252').decode(bytes);
  }
  return texto.replace(/^﻿/, '');
}

// Lê reunioes.csv e devolve { reunioes: [...], problemas: [...] }
function lerPlanilha() {
  const reunioes = [];
  const problemas = [];

  if (!fs.existsSync(ARQ_PLANILHA)) {
    problemas.push(`Não achei o arquivo ${ARQ_PLANILHA}. Ele precisa estar na mesma pasta do bot.js.`);
    return { reunioes, problemas };
  }

  let texto;
  try {
    texto = lerTextoDoArquivo(ARQ_PLANILHA);
  } catch (e) {
    problemas.push(`Não consegui abrir a planilha (ela está aberta e travada pelo Excel?). Detalhe: ${e.message}`);
    return { reunioes, problemas };
  }

  const linhas = texto.split(/\r?\n/);
  linhas.forEach((linhaBruta, i) => {
    const numLinha = i + 1;
    if (i === 0) return; // cabeçalho
    const linha = linhaBruta.trim();
    if (!linha || /^[;\s]*$/.test(linha)) return; // linha vazia: ignora em silêncio

    const col = linha.split(';').map((c) => c.trim().replace(/^"(.*)"$/, '$1').trim());
    const [tipoBruto, dataOuDia, horaBruta, assunto, pautaBruta, link] = col;

    if (!tipoBruto || !dataOuDia || !horaBruta || !assunto) {
      problemas.push(`Linha ${numLinha} ignorada: está incompleta (precisa de tipo, data_ou_dia, hora e assunto).`);
      return;
    }

    // Hora: aceita 07:30 ou 7:30
    const mh = horaBruta.match(/^(\d{1,2}):(\d{2})(?::\d{2})?$/);
    if (!mh || Number(mh[1]) > 23 || Number(mh[2]) > 59) {
      problemas.push(`Linha ${numLinha} ignorada: hora "${horaBruta}" inválida. Use o formato 07:30.`);
      return;
    }
    const hora = Number(mh[1]);
    const minuto = Number(mh[2]);
    const horaTxt = `${String(hora).padStart(2, '0')}:${String(minuto).padStart(2, '0')}`;

    const tipo = normalizar(tipoBruto);
    const reuniao = {
      linha: numLinha, tipo, hora, minuto, horaTxt, assunto,
      pauta: String(pautaBruta || '').split('|').map((x) => x.trim()).filter(Boolean),
      link: String(link || '').trim(),
    };

    if (tipo === 'unica') {
      const md = dataOuDia.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
      if (!md) {
        problemas.push(`Linha ${numLinha} ignorada: data "${dataOuDia}" inválida. Use o formato 25/12/2026.`);
        return;
      }
      const ms = Date.UTC(Number(md[3]), Number(md[2]) - 1, Number(md[1]));
      if (dataBR(ms) !== `${md[1].padStart(2, '0')}/${md[2].padStart(2, '0')}/${md[3]}`) {
        problemas.push(`Linha ${numLinha} ignorada: a data "${dataOuDia}" não existe no calendário.`);
        return;
      }
      reuniao.data = ms;
    } else if (tipo === 'semanal') {
      const dia = DIAS[normalizar(dataOuDia)];
      if (dia === undefined) {
        problemas.push(`Linha ${numLinha} ignorada: dia da semana "${dataOuDia}" não reconhecido. Use: segunda, terca, quarta, quinta, sexta, sabado ou domingo.`);
        return;
      }
      reuniao.diaSemana = dia;
    } else {
      problemas.push(`Linha ${numLinha} ignorada: tipo "${tipoBruto}" não reconhecido. Use "unica" ou "semanal".`);
      return;
    }

    reuniao.linkOk = reuniao.link.startsWith(INICIO_LINK) && reuniao.link.length > INICIO_LINK.length;
    if (!reuniao.linkOk) {
      problemas.push(`Linha ${numLinha} ("${assunto}"): o link "${reuniao.link || '(vazio)'}" NÃO começa com ${INICIO_LINK} — os avisos dessa reunião NÃO serão enviados até você colocar o link certo.`);
    }
    reunioes.push(reuniao);
  });

  return { reunioes, problemas };
}

// Devolve os horários (em "relógio de parede" de SP) das próximas
// ocorrências dessa reunião: hoje e amanhã (para avisos perto da meia-noite).
function ocorrenciasProximas(reuniao, agora) {
  const hojeMeiaNoite = Date.UTC(
    new Date(agora).getUTCFullYear(), new Date(agora).getUTCMonth(), new Date(agora).getUTCDate(),
  );
  const resultado = [];
  for (let d = 0; d <= 1; d++) {
    const dia = hojeMeiaNoite + d * 86400000;
    const vale = reuniao.tipo === 'unica'
      ? reuniao.data === dia
      : new Date(dia).getUTCDay() === reuniao.diaSemana;
    if (vale) resultado.push(dia + (reuniao.hora * 60 + reuniao.minuto) * 60000);
  }
  return resultado;
}

// Próxima vez que a reunião acontece (usado só para mostrar no terminal)
function proximaOcorrencia(reuniao, agora) {
  const hoje = Date.UTC(new Date(agora).getUTCFullYear(), new Date(agora).getUTCMonth(), new Date(agora).getUTCDate());
  for (let d = 0; d <= 370; d++) {
    const dia = hoje + d * 86400000;
    const vale = reuniao.tipo === 'unica' ? reuniao.data === dia : new Date(dia).getUTCDay() === reuniao.diaSemana;
    const inicio = dia + (reuniao.hora * 60 + reuniao.minuto) * 60000;
    if (vale && inicio > agora) return inicio;
  }
  return null;
}

// ---------- Mensagem ----------

function montarMensagem(reuniao, minutos) {
  const itens = reuniao.pauta.length ? reuniao.pauta.map((x) => `• ${x}`).join('\n') : '• (sem pauta)';
  return [
    'Fala, aqui é o agente da JG Shop informando! 🤖',
    `⏰ *Reunião em ${minutos} minutos!*`,
    `📌 Assunto: ${reuniao.assunto}`,
    `🕐 Horário: ${reuniao.horaTxt}`,
    '📋 Pauta:',
    itens,
    `🔗 Link: ${reuniao.link}`,
    'Bora, time! 💪',
  ].join('\n');
}

// ---------- Registro de avisos já enviados ----------

function carregarEnviados() {
  try {
    const lista = JSON.parse(fs.readFileSync(ARQ_ENVIADOS, 'utf8'));
    return new Set(Array.isArray(lista) ? lista : []);
  } catch {
    return new Set();
  }
}

function salvarEnviados(enviados, agora) {
  // Guarda só os últimos 60 dias para o arquivo não crescer para sempre
  const limite = dataISO(agora - 60 * 86400000);
  const lista = [...enviados].filter((k) => k.slice(0, 10) >= limite).sort();
  fs.writeFileSync(ARQ_ENVIADOS, JSON.stringify(lista, null, 2), 'utf8');
}

function chaveDoAviso(reuniao, inicio, minutos) {
  return `${dataISO(inicio)} ${reuniao.horaTxt} | ${reuniao.assunto} | ${minutos} min`;
}

// ---------- Mostrar resumo da planilha no terminal ----------

let ultimoResumo = '';
function mostrarResumo(reunioes, problemas, forcar = false) {
  const agora = agoraEmSaoPaulo();
  const linhas = [];
  linhas.push('------------------------------------------------------------');
  linhas.push(`Planilha lida: ${reunioes.length} reunião(ões) válida(s).`);
  for (const r of reunioes) {
    const prox = proximaOcorrencia(r, agora);
    const quando = r.tipo === 'semanal' ? `toda ${NOMES_DIAS[r.diaSemana]}` : `dia ${dataBR(r.data)}`;
    linhas.push(`  • ${r.assunto} — ${quando} às ${r.horaTxt}` +
      (prox ? ` (próxima: ${dataBR(prox)})` : ' (já passou)') +
      (r.linkOk ? '' : '  ⚠ LINK INVÁLIDO'));
  }
  for (const p of problemas) linhas.push(`  ⚠ ${p}`);
  linhas.push('------------------------------------------------------------');
  const texto = linhas.join('\n');
  // Só mostra de novo se a planilha mudou (para não poluir a tela)
  if (forcar || texto.replace(/\(próxima.*?\)/g, '') !== ultimoResumo.replace(/\(próxima.*?\)/g, '')) {
    console.log(texto);
    ultimoResumo = texto;
  }
}

// =====================================================================
//  MODO --verificar : só confere a planilha, sem WhatsApp
// =====================================================================
if (process.argv.includes('--verificar')) {
  const { reunioes, problemas } = lerPlanilha();
  mostrarResumo(reunioes, problemas, true);
  if (reunioes[0]) {
    console.log('\nExemplo da mensagem (primeira reunião):\n');
    console.log(montarMensagem(reunioes[0], AVISOS_MINUTOS[0]));
  }
  process.exit(0);
}

// =====================================================================
//  PARTE DO WHATSAPP
// =====================================================================
const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');

const MODO_TESTE = process.argv.includes('--teste');

const client = new Client({
  // LocalAuth = guarda o login na pasta .wwebjs_auth (não precisa ler o QR toda vez)
  authStrategy: new LocalAuth({ clientId: 'jg-shop' }),
  puppeteer: {
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  },
});

let idDoGrupo = null;

// Procura o grupo "Seller" (nome exato, S maiúsculo). Só ele recebe mensagens.
async function acharGrupo() {
  try {
    const chats = await client.getChats();
    const grupos = chats.filter((c) => c.isGroup && c.name === NOME_DO_GRUPO);
    if (grupos.length === 0) {
      idDoGrupo = null;
      log(`⚠ ATENÇÃO: não encontrei nenhum grupo chamado exatamente "${NOME_DO_GRUPO}". ` +
        'Confira o nome (maiúsculas contam) e se este WhatsApp participa do grupo. Vou tentar de novo no próximo minuto.');
      return null;
    }
    if (grupos.length > 1) {
      idDoGrupo = null;
      log(`⚠ ATENÇÃO: achei ${grupos.length} grupos chamados "${NOME_DO_GRUPO}". ` +
        'Para não mandar no grupo errado, NÃO vou enviar nada. Renomeie os outros grupos.');
      return null;
    }
    if (idDoGrupo !== grupos[0].id._serialized) log(`✅ Grupo "${NOME_DO_GRUPO}" encontrado.`);
    idDoGrupo = grupos[0].id._serialized;
    return idDoGrupo;
  } catch (e) {
    log(`⚠ Erro ao procurar o grupo: ${e.message}`);
    return null;
  }
}

async function enviarNoGrupo(texto) {
  const id = idDoGrupo || (await acharGrupo());
  if (!id) return false;
  await client.sendMessage(id, texto);
  return true;
}

// Roda a cada minuto: lê a planilha e manda os avisos que estiverem na hora
let verificando = false;
async function verificar() {
  if (verificando) return;
  verificando = true;
  try {
    const { reunioes, problemas } = lerPlanilha();
    mostrarResumo(reunioes, problemas);

    const agora = agoraEmSaoPaulo();
    const enviados = carregarEnviados();

    for (const r of reunioes) {
      for (const inicio of ocorrenciasProximas(r, agora)) {
        // Avisos em ordem: 10 min e depois 5 min.
        // O aviso de X minutos vale do momento "X min antes" até o próximo aviso
        // (ou até o início da reunião). Se o PC estava desligado e já passou
        // dessa janela, o aviso é pulado para não mandar "10 minutos" errado.
        const lista = [...AVISOS_MINUTOS].sort((a, b) => b - a);
        for (let i = 0; i < lista.length; i++) {
          const minutos = lista[i];
          const abre = inicio - minutos * 60000;
          const fecha = i + 1 < lista.length ? inicio - lista[i + 1] * 60000 : inicio;
          if (agora < abre || agora >= fecha) continue;

          const chave = chaveDoAviso(r, inicio, minutos);
          if (enviados.has(chave)) continue;

          if (!r.linkOk) {
            log(`⛔ AVISO NÃO ENVIADO: "${r.assunto}" (${minutos} min) — o link na planilha (linha ${r.linha}) ` +
              `não começa com ${INICIO_LINK}. Corrija a planilha e salve: tento de novo no próximo minuto.`);
            continue;
          }

          const ok = await enviarNoGrupo(montarMensagem(r, minutos));
          if (ok) {
            enviados.add(chave);
            salvarEnviados(enviados, agora);
            log(`📨 Aviso enviado no grupo "${NOME_DO_GRUPO}": ${chave}`);
          }
        }
      }
    }
  } catch (e) {
    log(`⚠ Erro durante a verificação (o bot continua rodando): ${e.message}`);
  } finally {
    verificando = false;
  }
}

async function modoTeste() {
  const { reunioes, problemas } = lerPlanilha();
  mostrarResumo(reunioes, problemas, true);
  const r = reunioes[0];
  if (!r) {
    log('⛔ TESTE CANCELADO: não há nenhuma reunião válida na planilha.');
  } else if (!r.linkOk) {
    log(`⛔ TESTE CANCELADO: o link da primeira reunião ("${r.link}") não começa com ${INICIO_LINK}. ` +
      'Cole o link do Google Meet na planilha, salve e rode o teste de novo.');
  } else if (await enviarNoGrupo(montarMensagem(r, AVISOS_MINUTOS[0]))) {
    log(`✅ TESTE ENVIADO no grupo "${NOME_DO_GRUPO}". Confira no celular!`);
    await new Promise((ok) => setTimeout(ok, 5000)); // espera a mensagem sair
  }
  await client.destroy();
  process.exit(0);
}

client.on('qr', (qr) => {
  console.log('\n📱 Abra o WhatsApp no celular > Configurações (ou ⋮) > Aparelhos conectados > Conectar um aparelho');
  console.log('   e aponte a câmera para o QR Code abaixo:\n');
  qrcode.generate(qr, { small: true });
});

client.on('authenticated', () => log('🔐 WhatsApp conectado (login salvo para as próximas vezes).'));
client.on('auth_failure', (m) => {
  log(`⛔ Falha no login: ${m}. Apague a pasta ".wwebjs_auth" e ligue o bot de novo para ler o QR Code.`);
  process.exit(1);
});
client.on('disconnected', (motivo) => {
  log(`⚠ O WhatsApp desconectou (${motivo}). O bot vai fechar; o iniciar.bat liga ele de novo sozinho.`);
  process.exit(1);
});

// IMPORTANTE: não existe nenhum "client.on('message', ...)" aqui.
// O bot NÃO lê e NÃO responde mensagens. Ele só envia avisos no grupo Seller.

client.on('ready', async () => {
  log('🤖 Bot pronto!');
  await acharGrupo();
  if (MODO_TESTE) return modoTeste();

  log(`Vou conferir a planilha a cada minuto (fuso ${FUSO}). Deixe esta janela aberta (pode minimizar).`);
  await verificar();
  // Alinha a verificação com a virada de cada minuto (ex.: 07:20:01)
  const ms = 60000 - (Date.now() % 60000) + 1000;
  setTimeout(() => {
    verificar();
    setInterval(verificar, 60000);
  }, ms);
  // Confere o grupo de novo a cada 30 min (caso tenha sido renomeado)
  setInterval(acharGrupo, 30 * 60000);
});

log(MODO_TESTE ? 'Ligando em MODO TESTE...' : 'Ligando o bot... (a primeira vez pode demorar 1 ou 2 minutos)');
client.initialize().catch((e) => {
  log(`⛔ Não consegui abrir o WhatsApp Web: ${e.message}`);
  log('Dica: se o bot já estiver aberto em outra janela, feche-a antes (só pode rodar um por vez).');
  process.exit(1);
});
