# 02: Modelo 3D da caneta no hero

**What to build:** Configurar o Three.js renderer, scene e camera compartilhados para toda a página, e construir a caneta rollerball de luxo com geometria programática (sem arquivos .glb ou .obj externos). A caneta deve ter acabamento chrome/metálico convincente e ser renderizada estaticamente no canvas do hero. O canvas deve ficar posicionado no hero sem bloquear o texto sobreposto.

**Blocked by:** 01 — Page scaffold e seções estáticas

**Status:** ready-for-agent

- [ ] Three.js carregado via CDN (cdnjs.cloudflare.com, versão pinada)
- [ ] Um único `WebGLRenderer` e `Scene` compartilhados para toda a página
- [ ] Caneta construída com `CylinderGeometry` (corpo) + `ConeGeometry` (ponta) + detalhes adicionais (tampa, clip)
- [ ] Material `MeshStandardMaterial` com propriedades metálicas: `metalness: 1`, `roughness: 0.1`
- [ ] Iluminação adequada (ambient + directional lights) para revelar o acabamento cromado
- [ ] Canvas posicionado no hero, atrás do texto, sem interceptar eventos de clique/scroll
- [ ] Caneta renderizada estaticamente (sem animação de scroll neste ticket)
- [ ] `requestAnimationFrame` loop básico rodando
