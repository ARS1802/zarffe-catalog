# 23. Centralizar a configuracao do Vite na View

Data: 2026-12-01

## Status

Aceito. Substitui a localização da configuração do Vite definida no ADR 22.

## Contexto

O cliente definiu que deve existir apenas um vite.config.js, dentro de view. A configuração adicional no Controller exigia um argumento extra para iniciar a interface.

## Decisão

Reunir o plugin React, as definições de API_PORT e API_KEY e as opções do servidor em view/vite.config.js. Remover controller/vite.config.js. Reutilizar controller/config.js para ler as variáveis do ambiente de forma consistente com a API.

## Consequências

A View volta a iniciar com npm run dev, sem argumento de configuração. API_PORT e API_KEY continuam disponíveis aos fetchers, e a porta da View continua definida por VITE_PORT, com strictPort e host local. As credenciais do MySQL não são expostas ao navegador.
