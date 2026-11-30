PAGEFIND = npx -y pagefind@1.5.2
SCRIPTS ?= ../bibliaccb-scripts

.PHONY: dados dev build

dados:
	@test -d $(SCRIPTS) || (echo "Clone setbox/bibliaccb-scripts em $(SCRIPTS) (texto e scripts dos dados)." && exit 1)
	$(MAKE) -C $(SCRIPTS) dados SITE=$(CURDIR)

dev: dados
	rm -rf .indice static/pagefind && hugo --minify -e development -d .indice
	$(PAGEFIND) --site .indice --output-path static/pagefind
	rm -rf .indice
	hugo server -e development --disableFastRender

build: dados
	@test -f $(SCRIPTS)/LICENCA-SBB.pdf || (echo "Sem licença da SBB ($(SCRIPTS)/LICENCA-SBB.pdf): publicação bloqueada." && exit 1)
	hugo --minify
	$(PAGEFIND) --site public
	$(MAKE) -C $(SCRIPTS) conferir SITE=$(CURDIR)
