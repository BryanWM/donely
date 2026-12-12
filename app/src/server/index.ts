import { execFile } from 'node:child_process';
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { serve } from '@hono/node-server';
import { serveStatic } from '@hono/node-server/serve-static';
import { Hono } from 'hono';
import type { InfoVersao } from '../shared/dominio';
import { criarApi } from './api';
import { conferirAtualizacao, versaoInstalada } from './atualizacao';
import { abrirBanco } from './db';
import { Repositorio } from './repositorio';

const RAIZ_APP = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
// app/.env é opcional (porta e caminho do banco: veja .env.example).
if (existsSync(join(RAIZ_APP, '.env'))) process.loadEnvFile(join(RAIZ_APP, '.env'));
const PORTA = Number(process.env.PORT ?? 3333);
const BANCO = process.env.DONELY_DB ?? join(RAIZ_APP, 'dados/donely.db');
const INTERFACE = join(RAIZ_APP, 'dist/client');

const repo = new Repositorio(abrirBanco(BANCO));
const app = new Hono();
// Aberto pelo atalho, o servidor sabe o grupo de processos do app inteiro (servidor e interface) e pode encerrá-lo.
const grupo = Number(process.env.DONELY_PGID);
// No Windows sem WSL não há grupo de processos: o atalho roda npm start, um servidor só, e encerrar a si mesmo basta.
const desligar = grupo > 0 ? () => {
  if (process.platform === 'win32') process.exit(0);
  try { process.kill(-grupo, 'SIGTERM'); } catch { process.exit(0); }
} : undefined;
// O botão "Criar atalho" das Configurações roda o script do sistema: .ps1 no Windows, .sh no Linux e no WSL.
const script = (nome: string) => join(RAIZ_APP, '../scripts', nome);
const comandoAtalho: [string, string[]] | undefined =
  process.platform === 'win32' ? ['powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', script('criar-atalho.ps1')]]
  : process.platform === 'linux' ? ['bash', [script('criar-atalho.sh')]]
  : undefined;
const criarAtalho = comandoAtalho && (() => new Promise<string>((ok, falha) => {
  execFile(...comandoAtalho, { timeout: 60_000, windowsHide: true }, (erro, saida, avisos) => {
    const ultima = (texto: string) => texto.trim().split('\n').pop() ?? '';
    if (erro) falha(new Error(ultima(avisos) || 'Não foi possível criar o atalho.'));
    else ok(ultima(saida).replace(/^Atalho criado: /, ''));
  });
}));
// Atualizações: confere a main do GitHub ao iniciar e depois a cada hora. Se a rede ainda não estiver pronta
// (comum logo ao abrir pelo atalho), tenta de novo em 1 e em 2 minutos. O resultado também sai no terminal.
let infoVersao: InfoVersao = { atual: versaoInstalada(RAIZ_APP), desatualizada: false };
async function conferirVersao(tentativa = 1) {
  try {
    infoVersao = await conferirAtualizacao(RAIZ_APP);
    console.log(infoVersao.desatualizada
      ? `Atualização disponível: a main tem ${infoVersao.faltam} alteração(ões) que esta cópia (versão ${infoVersao.atual}) não tem.`
      : `Versão ${infoVersao.atual}: em dia com a main.`);
  } catch (e) {
    console.log(`Não foi possível verificar atualizações (tentativa ${tentativa}): ${e instanceof Error ? e.message : e}`);
    if (tentativa < 3) setTimeout(() => conferirVersao(tentativa + 1), tentativa * 60_000);
  }
}
conferirVersao();
setInterval(() => conferirVersao(), 3_600_000);
app.route('/api', criarApi(repo, { desligar, criarAtalho, versao: async () => infoVersao }));

// Em produção (npm start) o próprio servidor entrega a interface já compilada.
if (existsSync(INTERFACE)) {
  app.use('/*', serveStatic({ root: INTERFACE }));
  app.get('*', async (c) => c.html(await readFile(join(INTERFACE, 'index.html'), 'utf8')));
}

serve({ fetch: app.fetch, port: PORTA, hostname: '127.0.0.1' }, ({ port }) => {
  console.log(`DONELY rodando em http://localhost:${port}`);
  console.log(`Banco: ${BANCO}`);
});
