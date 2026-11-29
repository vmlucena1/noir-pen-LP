# 06: Responsividade mobile

**What to build:** Aplicar breakpoints CSS para viewports abaixo de 768px, garantindo que a página seja legível e navegável em celular. O layout passa para single-column, o canvas Three.js é escalado proporcionalmente, e os tamanhos de fonte são reduzidos. O 3D não é desativado em mobile.

**Blocked by:** 05 — Animações de entrada das seções

**Status:** ready-for-agent

- [ ] Media query `@media (max-width: 767px)` cobrindo todas as seções
- [ ] Layout single-column em todas as seções (sem grids de múltiplas colunas)
- [ ] Canvas Three.js redimensionado para caber na viewport mobile sem overflow horizontal
- [ ] `renderer.setSize()` chamado novamente no `resize` event para manter o canvas responsivo
- [ ] Font sizes reduzidos para mobile (headlines, body, botão CTA)
- [ ] Sem scroll horizontal em nenhuma largura de viewport
- [ ] Testado visualmente em 375px (iPhone SE) e 768px (tablet)
