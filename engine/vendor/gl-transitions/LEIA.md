# gl-transitions no Slidex

Os shaders das transições `data-transition="particulas|estilhacar|liquido|dobra|tunel|glitch|vidro"` vêm da coleção [gl-transitions](https://github.com/gl-transitions/gl-transitions) (pacote npm `gl-transitions@3.4.0`, licença MIT; texto em `LICENSE`, nesta pasta). Cada shader está **embutido em `slidex.js`** (tabela `GLSL`), com o cabeçalho original (autor, licença, descrição): esta pasta guarda só a licença e este registro, para o deck funcionar sem internet e o HTML único (bundle) levar tudo junto.

| Slidex | Shader | Autor | Licença | Modificação |
|---|---|---|---|---|
| `particulas` | Disintegrate | gre | MIT | nenhuma no GLSL (parâmetros `particleSize` 0,0055 e `spread` 0,85) |
| `estilhacar` | Shatter | lbl | MIT | nenhuma no GLSL (`center` = elemento `data-portal`) |
| `liquido` | WaterDrop | Paweł Płóciennik | MIT | nenhuma no GLSL (`center` = `data-portal`) |
| `dobra` | PaperFold | gre | MIT | nenhuma |
| `tunel` | CrossZoom | rectalogic (porte de gre) | MIT | o centro do zoom virou parâmetro (`center`, fixo; o original anda de x = 0,25 a 0,75) |
| `glitch` | GlitchBands | Yoni Maltsman (@friendlyspinach) | MIT | nenhuma |
| `vidro` | FacetedGlass | gre | MIT | nenhuma (`facets` 5, `refraction` 0,08) |
| `metamorfose` | Metamorfose (do Slidex) | Slidex, inspirado em DisplacementMap (Travis Fischer, MIT) | MIT | escrito para o Slidex: o mapa de deslocamento é ruído fractal gerado no shader (sem textura) |

Para trocar ou acrescentar um shader: copie o `.glsl` (só os de licença MIT/BSD/permissiva, com o cabeçalho), acrescente-o à tabela `GLSL` e a `GL_KINDS` em `slidex.js`, registre aqui e em `THIRD_PARTY_NOTICES.md`.
