.PHONY: build build-ps serve

PORT ?= 8080

# Self-contained HTML in docs/index.html
build:
	bash tools/make/build-standalone.sh

# Same output via PowerShell 7
POWERSHELL ?= pwsh

build-ps:
	$(POWERSHELL) -NoProfile -File tools/make/build-standalone.ps1

# Development server, run from the repo root so that res/ is reachable
serve:
	@echo "Open http://localhost:$(PORT)/src/solar-system.html"
	python3 -m http.server $(PORT)
