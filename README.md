# Gentil Barbearia

Site institucional e sistema de agendamento da Gentil, em Itu (SP).

## Acessar o site

- GitHub Pages: **https://nicolawcarro-lab.github.io/gentil/**
- Lovable: **https://one-prompt-site-studio.lovable.app/**

Os dois endereços abrem o mesmo site, com agendamento, login e painel, usando o mesmo banco de dados. A versão do GitHub Pages é montada automaticamente pelo GitHub Actions a cada atualização da branch `main`.

## Desenvolvimento

Este projeto utiliza React, TanStack Start e Lovable Cloud.

```sh
bun install
bun run dev
```

As alterações feitas no editor do Lovable são sincronizadas com este repositório. Alterações enviadas para a branch `main` no GitHub também retornam ao Lovable.

## Publicação

- **Lovable:** botão **Publish** no editor.
- **GitHub Pages:** automático pelo workflow "Publicar no GitHub Pages" (Settings → Pages → Source: GitHub Actions).
