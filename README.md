# Minhas Ideias — PWA

App pessoal para organizar ideias em texto, link e imagem.
Funciona como PWA instalável no celular e desktop.

---

## Arquivos

```
minhas-ideias/
├── index.html      ← tela principal
├── style.css       ← estilos
├── app.js          ← lógica do app
├── sw.js           ← service worker (offline)
├── manifest.json   ← configuração do PWA
└── icons/
    ├── icon-192.png   ← ícone 192x192px (você cria)
    └── icon-512.png   ← ícone 512x512px (você cria)
```

---

## Deploy no Vercel (gratuito)

### Opção 1: via GitHub (recomendado)

1. Crie um repositório no GitHub e suba esses arquivos
2. Acesse vercel.com e clique em "Add New Project"
3. Importe o repositório
4. Clique em Deploy — pronto

### Opção 2: via Vercel CLI

```bash
npm i -g vercel
cd minhas-ideias
vercel
```

---

## Instalar no celular

### Android
1. Abra o link do Vercel no Chrome
2. Menu (3 pontos) > "Adicionar à tela inicial"

### iOS
1. Abra o link no Safari
2. Botão compartilhar > "Adicionar à tela de início"

---

## Instalar no Desktop

1. Abra o link no Chrome ou Edge
2. Clique no ícone de instalação na barra de endereço (ícone de computador com seta)
3. Confirme a instalação

---

## Ícones

Crie dois arquivos PNG nas dimensões:
- `icons/icon-192.png` — 192 x 192px
- `icons/icon-512.png` — 512 x 512px

Sugestão: use o Canva ou qualquer editor para gerar.
Fundo escuro (#0f0f0f) com o texto "MI" ou um símbolo central.

---

## Sincronização entre dispositivos

Atualmente os dados ficam no localStorage de cada dispositivo.
Para sincronizar celular e desktop, o próximo passo é integrar o Supabase.
Quando quiser evoluir para isso, é só pedir.
