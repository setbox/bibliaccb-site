PAGEFIND = npx -y pagefind@1.5.2
SCRIPTS ?= ../bibliaccb-scripts
BASEURL ?=
BASE ?= /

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
	@test -f $(SCRIPTS)/LICENCA.md || (echo "Sem registro da autorização de uso do texto ($(SCRIPTS)/LICENCA.md): publicação bloqueada." && exit 1)
	rm -rf public
	hugo --minify $(if $(BASEURL),--baseURL $(BASEURL))
	$(PAGEFIND) --site public
	$(MAKE) -C $(SCRIPTS) conferir SITE=$(CURDIR) BASE=$(BASE)
