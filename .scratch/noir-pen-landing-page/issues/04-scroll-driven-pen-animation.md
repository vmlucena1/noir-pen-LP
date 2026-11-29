# 04: Animação de scroll da caneta (hero → Features)

**What to build:** Conectar GSAP + ScrollTrigger à rotação da caneta 3D, de forma que ao scrollar do hero para a seção Features a caneta gire combinando eixo Y (revolução completa) com inclinação ±15° no eixo X, criando um efeito de "voo" tridimensional cinematográfico.

**Blocked by:** 03 — Campo de partículas de fundo

**Status:** ready-for-agent

- [ ] GSAP + ScrollTrigger carregados via CDN (cdnjs.cloudflare.com, versões pinadas)
- [ ] ScrollTrigger mapeando o progresso de scroll (hero → Features) para `pen.rotation.y` (0 → 2π) e `pen.rotation.x` (0 → ±0.26 rad / ±15°)
- [ ] A rotação em X deve oscilar suavemente (ida e volta) ao longo do scroll, não travar no extremo
- [ ] Animação vinculada ao scroll: avançar/recuar no scroll avança/recua a rotação proporcionalmente
- [ ] Nenhum "snap" ou lock de scroll forçado — o usuário controla livremente a velocidade
- [ ] A caneta retorna à posição neutra ao chegar na seção Features
