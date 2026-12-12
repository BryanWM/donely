import { useEffect, useRef, useState } from 'react';
import { COLUNAS, estaArquivada, ordenarTarefas, type Config, type Modelo, type Status, type Tarefa } from '../../shared/dominio';
import type { Acoes } from '../acoes';
import { pulsarContagem } from '../voo';
import { Cartao } from './Cartao';
import { Icone } from './Icone';

/** Contador da aba: quando muda, dá um pulso verde, mostrando para onde a tarefa foi (não pulsa ao abrir o app). */
export function Contagem({ n }: { n: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const antes = useRef(n);
  useEffect(() => {
    // com uma tarefa voando para esta aba, o pulso fica para a chegada (voo.ts)
    if (antes.current !== n && !ref.current?.closest('[data-chegando]') && !matchMedia('(prefers-reduced-motion: reduce)').matches) pulsarContagem(ref.current);
    antes.current = n;
  }, [n]);
  return <span ref={ref} className="contagem">{n}</span>;
}

interface Props {
  /** A pasta aberta: só os cards desta coluna aparecem (no kanban aparecem as três). */
  coluna: Status;
  kanban: boolean;
  onKanban: (ligado: boolean) => void;
  tarefas: Tarefa[];
  config: Config;
  hoje: string;
  acoes: Acoes;
  onAbrir: (id: string) => void;
  onConfig: () => void;
  onNova: () => void;
}

export function Quadro({ coluna, kanban, onKanban, tarefas, config, hoje, acoes, onAbrir, onConfig, onNova }: Props) {
  const [busca, setBusca] = useState('');
  const [cliente, setCliente] = useState('');
  const [tipo, setTipo] = useState('');
  const [modelo, setModelo] = useState<'' | Modelo>('');

  const noQuadro = tarefas.filter((t) => !estaArquivada(t, config.arquivarAposDias, hoje));
  const q = busca.trim().toLowerCase();
  const visiveis = noQuadro.filter((t) => (!cliente || t.cliente === cliente) && (!tipo || t.tipo === tipo) && (!modelo || t.modelo === modelo)
    && (!q || [t.titulo, t.cliente, t.notas].some((x) => x.toLowerCase().includes(q))));
  const clientes = [...new Set(noQuadro.map((t) => t.cliente).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'pt-BR'));
  const tipos = [...new Set([...config.tipos, ...noQuadro.map((t) => t.tipo).filter(Boolean)])];

  const cardsDe = (c: Status) => {
    const daColuna = visiveis.filter((t) => t.status === c);
    return c === 'concluido' ? daColuna.sort((a, b) => (b.concluidoEm ?? '').localeCompare(a.concluidoEm ?? '')) : ordenarTarefas(daColuna, hoje);
  };
  const lista = cardsDe(coluna);

  // Sem nenhum Projeto na lista, a coluna Cliente não serve para nada: some. Com um Projeto, volta.
  const semCliente = lista.length > 0 && lista.every((t) => t.modelo === 'rapido');

  const filtrando = Boolean(q || cliente || tipo || modelo);
  const limparFiltros = () => { setBusca(''); setCliente(''); setTipo(''); setModelo(''); };

  const notaConcluido = (
    <p className="nota-coluna"><Icone nome="arquivo" tamanho={14} />
      Vão para o Histórico {config.arquivarAposDias === 1 ? 'no dia seguinte' : `após ${config.arquivarAposDias} dias`} · <button type="button" onClick={onConfig}>Mudar o prazo</button></p>
  );

  const cartoes = (c: Status, cards: Tarefa[]) => cards.length
    ? cards.map((t) => <Cartao key={t.id} tarefa={t} kanban={kanban} hoje={hoje} arquivarAposDias={config.arquivarAposDias}
        onAbrir={() => onAbrir(t.id)}
        onIniciar={() => acoes.mover(t.id, 'fazendo')} onConcluir={() => acoes.mover(t.id, 'concluido')} onArquivar={() => acoes.arquivar(t.id)} />)
    : filtrando && noQuadro.some((t) => t.status === c) ? (
      <div className="vazio">
        <p>Nenhuma tarefa em {COLUNAS.find((x) => x.id === c)!.nome} com esses filtros.</p>
        <button type="button" className="btn texto pequeno" onClick={limparFiltros}>Limpar filtros</button>
      </div>
    ) : c === 'a_fazer' ? (
      <div className="vazio">
        <p>{noQuadro.length ? 'Nada a fazer por aqui.' : 'Comece pela sua primeira tarefa.'}</p>
        <button type="button" className="btn texto pequeno" onClick={onNova}><Icone nome="mais" tamanho={14} />Novo card</button>
      </div>
    ) : <p className="vazio">{
        c === 'concluido' ? 'Nada concluído por enquanto.'
        : 'Nada em andamento. Inicie uma tarefa em A fazer e ela vem para cá.'}</p>;

  return (
    <>
      <div className="barra-filtros">
        <div className="filtros">
        <label>Buscar
          <span className="busca"><Icone nome="busca" /><input type="search" value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Título, cliente ou nota" /></span>
        </label>
        <label>Cliente
          <select value={cliente} onChange={(e) => setCliente(e.target.value)}>
            <option value="">Todos</option>{clientes.map((c) => <option key={c}>{c}</option>)}
          </select>
        </label>
        <label>Tipo
          <select value={tipo} onChange={(e) => setTipo(e.target.value)}>
            <option value="">Todos</option>{tipos.map((c) => <option key={c}>{c}</option>)}
          </select>
        </label>
        <label>Modelo
          <select value={modelo} onChange={(e) => setModelo(e.target.value as '' | Modelo)}>
            <option value="">Todos</option><option value="projeto">Projetos</option><option value="rapido">Rápidos</option>
          </select>
        </label>
        </div>
        <div className="segmentado" role="radiogroup" aria-label="Visualização dos cards">
          <button type="button" role="radio" aria-checked={!kanban} className={kanban ? '' : 'ativo'} onClick={() => onKanban(false)}><Icone nome="pasta" tamanho={14} />Pastas</button>
          <button type="button" role="radio" aria-checked={kanban} className={kanban ? 'ativo' : ''} onClick={() => onKanban(true)}><Icone nome="kanban" tamanho={14} />Kanban</button>
        </div>
        <button type="button" className="btn principal" onClick={onNova}><Icone nome="mais" />Novo card</button>
      </div>

      {kanban ? (
        <div className="kanban">
          {COLUNAS.map((c) => (
            <section key={c.id} className="kanban-coluna" aria-labelledby={`aba-${c.id}`}>
              {/* o id é o mesmo da aba no modo Pastas: é o destino do card em voo (voo.ts) */}
              <h2 id={`aba-${c.id}`}><span className={`ponto ponto-${c.id}`} />{c.nome}<Contagem n={noQuadro.filter((t) => t.status === c.id).length} /></h2>
              {c.id === 'concluido' && notaConcluido}
              <div className="kanban-cartoes">{cartoes(c.id, cardsDe(c.id))}</div>
            </section>
          ))}
        </div>
      ) : (
        <>
          {coluna === 'concluido' && notaConcluido}
          <div className={`lista-cartoes ${semCliente ? 'sem-cliente' : ''}`}>
            <div className="lista-cab" aria-hidden="true">
              <span>Tarefa</span><span className="cab-cliente">Cliente</span><span className="cab-tipo">Tipo</span><span>Prioridade</span><span>{coluna === 'concluido' ? 'Vai para o histórico' : 'Prazo'}</span><span>Itens</span><span />
            </div>
            {cartoes(coluna, lista)}
          </div>
        </>
      )}
    </>
  );
}
