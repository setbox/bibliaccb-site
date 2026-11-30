PAGEFIND = npx -y pagefind@1.5.2

.PHONY: dados dev build

dados:
	python3 -I pipeline/build_arc.py

dev: dados
	rm -rf .indice static/pagefind && hugo --minify -e development -d .indice
	$(PAGEFIND) --site .indice --output-path static/pagefind
	rm -rf .indice
	hugo server -e development --disableFastRender

build: dados
	@test -f licenca-pendente/LICENCA-SBB.pdf || (echo "Sem licença da SBB (licenca-pendente/LICENCA-SBB.pdf): publicação bloqueada." && exit 1)
	hugo --minify
	$(PAGEFIND) --site public
