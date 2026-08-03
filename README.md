# Triagem de contratos — Lei 14.789/2023

Aplicação web de página única para triagem técnica de elegibilidade a crédito
fiscal de subvenção para investimento (Lei nº 14.789/2023), em operações de
financiamento, repasse ou fomento entre cooperativas e instituições
financeiras.

## Funcionalidade

- Upload de contratos em PDF ou DOCX, um ou vários por vez (arrastar e soltar
  ou seleção manual).
- Campos opcionais: data do protocolo de habilitação na RFB, regime de
  tributação da cooperativa e upload da ficha do ativo imobilizado.
- Cada contrato é enviado à API da Anthropic (`/v1/messages`, modelo
  `claude-sonnet-4-6`) com um system prompt especializado que aplica o
  roteiro de oito blocos de análise da Lei 14.789/2023.
- A resposta é renderizada como ficha em markdown, com o bloco JSON
  estruturado extraído para consolidação em painel.
- Painel consolidado com tabela ordenável, filtros por status, rota de
  concessão e natureza da subvenção, e semáforo visual (verde / amarelo /
  laranja / vermelho).
- Exportação de todas as análises concluídas para CSV.
- Persistência local (localStorage) entre sessões, com opção de limpar os
  dados.

## Como rodar

```bash
npm install
npm run dev
```

A chave da API da Anthropic é informada pelo usuário na própria interface e
armazenada apenas no `localStorage` do navegador — as chamadas à API são
feitas diretamente do cliente.

## Aviso

A ficha gerada é uma triagem técnica automatizada, não um parecer jurídico
definitivo. Toda conclusão exige validação humana antes de decisões de
crédito fiscal.

## Stack

React + TypeScript + Vite, `@anthropic-ai/sdk`, `marked` + `dompurify` para
renderização de markdown, `mammoth` para extração de texto de arquivos DOCX.
