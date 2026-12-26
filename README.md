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

### Proteção do formulário

O visitante pede um código de seis algarismos. Só o pedido seguinte, com o código correto e o mesmo endereço, pode enviar a mensagem ao titular. Os pedidos de código usam texto fixo, sem conteúdo escrito pelo visitante. Os dados da empresa são facultativos. A confirmação prova acesso à caixa de correio naquele momento.

| Controlo | Códigos | Mensagens |
|---|---|---|
| Por IPv4 ou prefixo IPv6 /64 | 3 em 15 min e 8 em 24 h | 3 em 15 min e 8 em 24 h |
| Por endereço normalizado | 1 em 90 s, 3 por hora e 5 em 24 h | 3 em 24 h |
| Por ambiente | 8 por hora e 24 em 24 h | 6 por hora e 20 em 24 h |

Cada código expira em 10 minutos, admite cinco tentativas e só pode ser usado uma vez. Um novo pedido da mesma origem para a mesma caixa invalida o anterior. As reservas e a utilização do código ficam na mesma transação PostgreSQL, antes do envio pela Resend. Uma falha do fornecedor também consome a reserva. Um pedido repetido com o mesmo endereço normalizado, assunto e texto é bloqueado durante 24 horas.

O servidor depende do cabeçalho de origem gerido pela Vercel. A aplicação só grava identificadores HMAC, desafios aleatórios, contagens e tempos nas tabelas do formulário. Exclui logicamente registos expirados e limpa-os na próxima transação de contacto. Sem tráfego podem permanecer até ao próximo pedido. A entrega e as caixas de correio têm as suas próprias políticas de conservação. A quota da classificação é independente, com 8 pedidos por origem e 30 no total por minuto e um intervalo de 3 segundos por jogador.

[Fontes e atribuições](THIRD_PARTY.md)
