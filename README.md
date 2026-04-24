# AppDrink

Aplicativo de drinks pronto para publicar no GitHub.

## O que o projeto tem

- Área do cliente para informar nome, drink e preferência de açúcar
- Cardápio com os drinks:
  - Caipirinha de limão
  - Caipirinha 3 limões
  - Aperol
  - Pisco sour
  - Moscow mule
  - Logoon Blue
  - Caipirinha de Tangerina
  - Gin tonica
- Espaço com IA para sugerir um drink do cardápio com base no gosto da pessoa
- Área do admin para visualizar os pedidos feitos
- Salvamento local com `localStorage`
- Exportação dos pedidos em JSON

## Como usar

1. Abra o arquivo `index.html` no navegador.
2. Preencha o nome, escolha o drink e selecione o nível de açúcar:
   - mais açúcar
   - normal
   - menos açúcar
   - sem açúcar
3. Para receber uma sugestão, use a área de IA.
4. Os pedidos enviados aparecem automaticamente no painel do admin.

## Estrutura

- `index.html`: interface principal
- `styles.css`: visual do app
- `script.js`: lógica dos pedidos, sugestão e painel admin

## Observação

O espaço de IA foi implementado com uma lógica inteligente local, sem depender de API externa. Se depois você quiser, dá para conectar com OpenAI ou outro serviço real de IA.
