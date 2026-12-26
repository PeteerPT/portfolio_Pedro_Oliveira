# PO95 · Pedro Oliveira

Um portfólio sobre sistemas, infraestrutura e automação dentro de um computador retro. O visitante pode ligar o monitor, explorar o escritório e abrir os projetos em janelas. Há uma versão leve que funciona sem JavaScript.

## Como experimentar

Com Node.js 24 e npm, numa cópia limpa desta revisão, executar os seguintes comandos.

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm run build
npm test
npm run preflight
```

A pasta `public/` contém apenas o site estático. Para o explorar localmente, servir essa pasta por HTTP em localhost. A entrada é `index.html`. Os atalhos para o modo leve são `leve.html`, `leve-en.html`, `leve-fr.html` e `leve-es.html`.

O código da interface está em `site/`. O build valida os ficheiros contra o inventário de integridade em `scripts/release.json`. Para alterar a seleção de ficheiros, rever as origens e os respetivos hashes antes de atualizar o inventário.

## Funcionalidades

- Escritório com WebGL, alternativa estática e modo de movimento reduzido.
- Ambiente de trabalho em português, inglês, francês e espanhol.
- Projetos, competências, experiência e currículos PDF em quatro idiomas.
- Ferramentas locais, jogos de palavras, Campo Minado e Cobrinha.
- Sons de monitor e ambiente, com 30 instrumentais lo-fi originais criados com Sound.

Os quatro currículos de publicação estão em `site/cv/`. As cópias de publicação preservam o conteúdo dos documentos. Os jogos de fornecedores externos e as chaves de serviços ficam fora do pacote. Word Guess usa a incorporação oficial da PixPause. Os restantes adaptadores externos permanecem inativos. A pasta `adapters/` fica fora do site compilado.

## Serviços opcionais

A configuração da Vercel define duas funções HTTP em `api/`. A classificação partilhada depende de PostgreSQL, com o esquema em `db/001.sql`. As variáveis de ligação, de controlo de abuso e de correio são exclusivas do servidor. Sem configuração, o navegador mantém os recordes pessoais e o formulário indica que o envio está indisponível. Os testes usam apenas dados fictícios e nunca enviam correio.

[Fontes e atribuições](THIRD_PARTY.md)
