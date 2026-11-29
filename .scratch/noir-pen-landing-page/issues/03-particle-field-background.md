# 03: Campo de partículas de fundo

**What to build:** Adicionar ~300 partículas à scene Three.js compartilhada, que derivam lentamente pelo espaço 3D e são visíveis como fundo em todas as seções da página. As partículas devem parecer sutis e premium — não distrativas — e ficar atrás de todo o conteúdo HTML.

**Blocked by:** 02 — Modelo 3D da caneta no hero

**Status:** ready-for-agent

- [ ] `Three.js Points` com `BufferGeometry` de ~300 partículas distribuídas aleatoriamente no espaço 3D
- [ ] Partículas pequenas, brancas e semitransparentes (`PointsMaterial` com `size` reduzido)
- [ ] Drift lento: cada partícula se move levemente por frame no `requestAnimationFrame` loop existente
- [ ] Canvas fixo (`position: fixed`) cobrindo toda a viewport, com `z-index` abaixo do conteúdo HTML
- [ ] Partículas visíveis ao scrollar por todas as 6 seções
- [ ] Performance: nenhuma criação de objeto por frame; geometria e material reutilizados
