# Triagem de contratos — Lei 14.789/2023

Aplicação web de página única para triagem técnica de elegibilidade a crédito
fiscal de subvenção para investimento (Lei nº 14.789/2023), em operações de
financiamento, repasse ou fomento entre cooperativas e instituições
financeiras.

A aplicação tem duas ferramentas, em abas, compartilhando a mesma chave de
API:

## 1. Contratos individuais

- Upload de contratos em PDF ou DOCX, um ou vários por vez (arrastar e soltar
  ou seleção manual).
- Campos opcionais: data do protocolo de habilitação na RFB, regime de
  tributação da cooperativa e upload da ficha do ativo imobilizado.
- Cada contrato é enviado à API da Anthropic (`/v1/messages`, modelo
  `claude-sonnet-4-6`) com um system prompt especializado que aplica o
  roteiro de oito blocos de análise da Lei 14.789/2023.
- A resposta é renderizada como ficha em markdown, com o bloco JSON
  estruturado extraído para consolidação em painel.

## 2. Carteira consolidada

- Implementa a Camada 2 ("prompt de classificação") do *Prompt universal —
  carteira de contratos subsidiados sob a Lei 14.789/2023* (v3).
- Recebe o CSV canônico produzido pela Camada 1 (`normalizador.py`, script
  Python que não faz parte deste repositório) — upload de arquivo ou colar o
  texto direto.
- Roda três validações obrigatórias antes de classificar: taxa fora da faixa
  plausível (erro clássico de escala do campo `campo_dias`), contrato
  duplicado e vencimento anterior à data de assinatura. Nenhuma linha é
  descartada automaticamente — os alertas ficam visíveis para revisão
  humana.
- Permite anotar observações adicionais por linha (ato concessivo,
  contrapartidas, rateio entre ato cooperativo e não cooperativo) antes de
  classificar.
- Classifica cada contrato/subcrédito individualmente pela API (Blocos 1–5:
  programa e fonte do recurso, natureza do investimento, requisitos do art.
  4º, regime aplicável, filtro cooperativa).

## Funcionalidade comum às duas ferramentas

- Painel consolidado com tabela ordenável e filtros por status, e semáforo
  visual (verde / amarelo / laranja / vermelho).
- Exportação para CSV.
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
