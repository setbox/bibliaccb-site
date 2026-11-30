# Procedência do texto bíblico

O texto (Almeida Revista e Corrigida, 1995, Sociedade Bíblica do Brasil) e os scripts que geram `data/biblia/` ficam no repositório privado [setbox/bibliaccb-scripts](https://github.com/setbox/bibliaccb-scripts), com a procedência completa.

O uso foi autorizado (registro em `LICENCA.md` no bibliaccb-scripts). O texto continua fora deste repositório: `data/biblia/` não é versionado, e o `make build` se recusa a rodar sem esse registro. A compilação de produção roda no GitHub Actions (`.github/workflows/publicar.yml`).

```bash
git clone git@github.com:setbox/bibliaccb-scripts.git ../bibliaccb-scripts
make dev
```
