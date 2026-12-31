# Texto bíblico usado pelo Livety Dwell

`blivre.tsv` traz o texto da **Bíblia Livre** (BLIVRE), um versículo por linha, em UTF-8. Cada linha tem quatro campos separados por tabulação:

1. o livro, de 1 a 66, na ordem de Gênesis a Apocalipse;
2. o capítulo;
3. o versículo;
4. o texto.

O banco do Livety Dwell carrega este arquivo uma vez, por migração, e confere o MD5 antes de carregar. O app usa o arquivo para buscar o texto da referência que a pessoa escolhe para o perfil. A migração aponta para um commit fixo, então mudar o arquivo depois não altera o que já foi carregado.

## Fonte e licença

Bíblia Livre: Copyright © Diego Santos, Mario Sérgio e Marco Teles, <http://sites.google.com/site/biblialivre/>, fevereiro de 2018. Licença Creative Commons Atribuição 3.0 Brasil (<http://creativecommons.org/licenses/by/3.0/br/>). Reprodução permitida desde que devidamente mencionados fonte e autores.

Arquivo de origem: `porbr2018_vpl.txt`, do pacote `porbr2018_vpl.zip` do eBible.org (<https://ebible.org/find/details.php?id=porbr2018>), com data de 28/11/2026.

## O que mudamos

Só a formatação. Nenhuma palavra do texto mudou.

- Retiramos os colchetes que marcam as palavras acrescentadas pelos tradutores.
- Retiramos duas chaves soltas, em Marcos 14:70 e Romanos 16:20.
- Trocamos por apóstrofo o acento agudo de "d´água", em Isaías 14:23.
- Juntamos espaços repetidos e tiramos o espaço antes da pontuação e depois de aspas e parênteses de abertura.
- Deixamos de fora Atos 28:29, que não tem texto na fonte. Marcos 5:19 também falta na fonte.

`converter.mjs` faz essa conversão: `node converter.mjs porbr2018_vpl.txt blivre.tsv`.

Resultado: 31.100 versículos, 4.152.903 bytes, MD5 `b03a58f96c27a3f1b41ebf9d5d1fd4bb`.
