# Rolex em 3D · estudo conceitual

Projeto independente de design e 3D. **Não é um site oficial**, não vende relógios e não tem afiliação com a Rolex SA.

## Rodar

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
```

## Estrutura

- `app/(site)/page.tsx`: home (Hero, Coleção, Modelos 3D, Mecanismo, Tecnologia, História, Contato)
- `app/(site)/modelos/[slug]`: página de cada modelo (visualizador 3D, variações, galeria, especificações)
- `app/(site)/template.tsx`: transição entre páginas
- `components/`: Header, Hero, WatchViewer3D, WatchCollection, WatchCard, MechanismAnimation, TechnologySection, HistorySection, ProductDetails, ContactSection, Footer, Cursor
- `components/three/`: modelo procedural do relógio (`Watch3D`), peças do movimento (`MechanismParts`), texturas geradas em canvas, iluminação de estúdio e o `SceneCanvas` (monta perto da tela, pausa fora dela, imagem estática sem WebGL)
- `lib/watches.ts`: dados dos modelos e da linha do tempo

## Modelos 3D

Os relógios são **procedurais** (geometria gerada em código), não arquivos oficiais. Para trocar por modelos licenciados (.glb):
carregue com `useGLTF` dentro de `Watch3D` e mantenha os `onClick` por peça para os pontos interativos continuarem funcionando.

## Renderizações estáticas

`public/renders/*.png` são geradas a partir do próprio modelo 3D pela rota `/render` (só em desenvolvimento):
`/render?slug=submariner&v=0&a=front` (ângulos: `front`, `three`, `side`, `top`, `mech`).

## Conteúdo

Especificações conferidas em fontes públicas (rolex.com, newsroom.rolex.com, imprensa especializada) em nov/2026.
Sem preços nem estoque: isso fica com o revendedor oficial. O formulário de contato é demonstrativo e não envia nada.
