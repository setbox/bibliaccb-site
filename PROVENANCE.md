# Procedência do texto bíblico

## Texto do site: Almeida Revista e Corrigida, SBB, 1995

**Licença pendente. Não publicar.** É a versão usada nas congregações da CCB. O texto tem direitos autorais da Sociedade Bíblica do Brasil, e a publicação depende de licença da SBB.

| Item | Valor |
|---|---|
| Edição | Almeida Revista e Corrigida, 1995, Sociedade Bíblica do Brasil |
| Cópia de desenvolvimento | `licenca-pendente/arc-sbb-1995/`, de [damarals/biblias](https://github.com/damarals/biblias), commit `94ec6c4411653bc1fab20bc7771286c3aaaccc1d`, pasta `data/canonical/ARC` |
| Conteúdo | 66 livros, 1.189 capítulos, 31.105 versículos, só o texto dos versículos (sem títulos de seção nem referências) |
| Alterações | nenhuma: `pipeline/build_arc.py` copia o texto e confere caractere a caractere |
| Qualidade conhecida | `licenca-pendente/arc-sbb-1995/ARC.md` lista 108 versículos com pontuação final suspeita na cópia |

Regras:

- `licenca-pendente/` e `data/biblia/` ficam fora do git (`.gitignore`). Nada desse texto vai para repositório, CI ou hospedagem antes da licença.
- Com a licença: trocar a cópia de terceiros pelo arquivo oficial enviado pela SBB, guardar o contrato em `licenca-pendente/LICENCA-SBB.pdf`, rodar `pipeline/build_arc.py` e só então liberar a publicação.

## Como reproduzir

```bash
python3 -I pipeline/build_arc.py    # ARC (SBB) -> data/biblia/, sem alteração
```
