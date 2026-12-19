# DONELY

Quadro pessoal de tarefas que roda na sua máquina. Você organiza o trabalho em pastas (A fazer, Fazendo, Concluído), registra os pedidos que chegam fora do plano e guarda tudo o que foi feito num Histórico pronto para virar relatório.

<img width="1672" height="941" alt="Painel Kanban de Tarefas em Verde-claro" src="https://github.com/user-attachments/assets/ebb4fa41-8750-4a7f-9230-9fb438268af8" />

Não precisa de conta em serviço nenhum. Os dados ficam num arquivo na sua máquina, e o servidor só aceita conexões dela mesma.

## O que ele faz

- **Fluxo em pastas.** Toda tarefa começa em A fazer e anda pelo fluxo com um botão por etapa: Iniciar, Concluir e Arquivar. Não há arrastar nem mover à mão, para o quadro refletir o que de fato aconteceu.
- **Pastas ou Kanban.** Veja uma etapa por vez, em lista, ou as três lado a lado, em colunas.
- **Dois modelos de card.** O **Projeto** tem briefing, referências, checklist e o material produzido, nessa ordem. O **Rápido** tem só título, descrição, tipo, prazo, prioridade e checklist, para as tarefas do dia a dia.
- **Caderno** (tecla `N`). Anotações por pessoa e rascunhos de ideias, em Markdown, com salvamento automático.
- **Não planejadas.** A Captura rápida (tecla `C`) registra em segundos um pedido que chegou no meio do dia, e um cronômetro mede o tempo gasto nele.
- **Histórico.** O que foi concluído vai sozinho para o Histórico depois de alguns dias, com relatório por semana, mês ou período, para copiar ou imprimir em PDF.
- **Comemoração.** Cada tarefa concluída ganha uma animação da logo.

## Como usar

Precisa do **Node 22.13 ou mais novo** (`node --version`).

```bash
cd app
npm install
npm start
```

Abra **http://localhost:3333**. Para parar, aperte `Ctrl+C` no terminal.

O Node avisa ao iniciar que o SQLite embutido é experimental. É esperado e não afeta o uso.

**Atalho na área de trabalho (Windows e Linux):** com o app aberto, vá em **Configurações › Atalho › Criar atalho**. O atalho DONELY, com o ícone da marca, sobe o app e abre o navegador. Aberto por ele, o app ganha o botão **Desligar** no topo. Detalhes no [guia de uso](docs/uso.md#atalho-na-área-de-trabalho).

## Seus dados e backup

Tudo fica na sua máquina, na pasta `app/dados/`, sem nuvem e sem conta. Faça backup copiando essa pasta inteira, com o DONELY desligado, para um lugar seguro. O passo a passo, pelo Windows ou pelo terminal, e como restaurar estão no [guia de uso](docs/uso.md#backup).

## Documentação

| Documento | Para quê |
|---|---|
| [Guia de uso](docs/uso.md) | As pastas, o card, a Captura rápida, o Histórico, as configurações, o atalho e o backup |
| [Arquitetura](docs/arquitetura.md) | Como o app é montado: servidor, banco, interface e segurança |
| [API](docs/api.md) | As rotas do servidor local |
| [Versão e atualizações](docs/versionamento.md) | Como a versão é numerada e como o app avisa que há atualização |
| [Organizar com IA](docs/prompt-ia.md) | Os prompts para organizar ideias, cards e conversas numa IA gratuita |
| [Desenvolvimento](docs/desenvolvimento.md) | Rodar em modo de desenvolvimento, testes e convenções |
| [Sistema de design](DESIGN.md) | Cores, tipografia, componentes e regras visuais |
| [Por que um app local](docs/arquitetura.md#por-que-um-app-local) | A escolha de Node, SQLite e nenhuma nuvem |

## Estrutura do repositório

```
app/                  o quadro (Node + Hono + React + SQLite)
brand/legado-donko/   a marca original do Donko, de onde o DONELY nasceu
docs/                 documentação do projeto
scripts/              atalho da área de trabalho (iniciar e criar-atalho, em .sh e .ps1)
DESIGN.md             sistema de design
```

## Créditos

O DONELY começou como um fork do **[Donko](https://github.com/HigorLoren/donko)**, o kanban open source criado por **Higor Lorenzon** ([@HigorLoren](https://github.com/HigorLoren)). O app foi reescrito do zero, mas a ideia, a referência de interface e o logo que deu origem à marca DONELY vêm do Donko. Obrigado, Higor.

O Donko é distribuído sob a licença MIT, Copyright (c) 2019 Higor Lorenzon. O texto completo está em [brand/legado-donko/LICENSE](brand/legado-donko/LICENSE).

## Licença

O DONELY é gratuito e de código aberto, sob a [licença MIT](LICENSE). Qualquer pessoa pode usar, copiar, modificar e distribuir, inclusive para fins comerciais, desde que mantenha o aviso de copyright.

**Nome e logo:** a licença MIT vale para o código. O nome DONELY, o logo e a identidade visual são de Bryan Marques e não estão incluídos nela. Você pode rodar o app como ele é, mas, se publicar uma versão modificada ou um produto derivado, use outro nome e outro logo. O material do Donko em `brand/legado-donko/` segue a licença MIT do projeto original.
