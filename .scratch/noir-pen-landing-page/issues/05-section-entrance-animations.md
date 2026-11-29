# 05: Animações de entrada das seções

**What to build:** Adicionar animações de entrada via GSAP ScrollTrigger para o conteúdo de texto e elementos visuais de cada uma das 6 seções. Ao entrar no viewport, cada elemento deve animar com fade-in e slide-up suaves, reforçando a sensação de premium e fluidez da página.

**Blocked by:** 04 — Animação de scroll da caneta

**Status:** ready-for-agent

- [ ] Cada seção tem ao menos um ScrollTrigger de entrada (trigger na seção, animação no conteúdo)
- [ ] Animação padrão: `opacity: 0 → 1` + `y: 40px → 0` com `ease: power2.out`
- [ ] Elementos que entram em sequência dentro de uma seção usam `stagger` para evitar entrada simultânea
- [ ] Headlines, parágrafos e ícones de feature animam separadamente (não como bloco)
- [ ] Nenhuma animação repete ao fazer scroll para cima (once: true no ScrollTrigger)
- [ ] Performance: nenhuma animação usa `layout`-triggering properties (só `transform` e `opacity`)
