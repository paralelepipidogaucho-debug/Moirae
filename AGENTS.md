# Moirae: guia para agentes

Extensão do Owlbear Rodeo em JavaScript puro, sem build. O Netlify publica `public/`.

## Arquivos

- `public/ficha.js`: sistemas, regras, leitura e importação. Sem DOM e sem SDK.
- `public/desenho.js`: transforma uma ficha em formas vetoriais relativas ao token.
- `public/marcadores.js`: roda em segundo plano no Owlbear (`background.html`) e sincroniza as formas como anexos do token.
- `public/previa.js`: desenha as mesmas formas em SVG na demonstração.
- `public/painel.js`, `index.html`, `moirae.css`: painel da extensão e página fora do Owlbear.
- `public/exemplos.js`: personagens fictícios, usados só na demonstração.
- `netlify/functions/maxrpg.mts`: lê fichas públicas do MaxRPG em `/api/maxrpg`.

## Decisões

- A ficha fica nos metadados do token (`CHAVE` em `ficha.js`). Não há banco de dados. Mudar `CHAVE`, `MARCA` ou `SALA` faz as fichas existentes sumirem.
- As chaves são diferentes das da Morae para as duas extensões não disputarem os mesmos marcadores.
- Um sistema novo entra em `SISTEMAS`. O campo `formato` (`barra`, `vitalidade`, `regioes`, `mojuba`) escolhe o desenho e os blocos `data-formato` do painel.
- Cada forma precisa de um `tipo` único por token: é por ele que `marcadores.js` atualiza em vez de recriar.
- Letras e números no token são traços (`TRACOS`). Um caractere fora da tabela vira hífen.
- Só um cliente desenha por vez: o mestre, ou o dono do token quando não há mestre na sala.
- O Moirae RPG exige login e não oferece leitura externa. A ligação é por texto colado (`lerTextoMoirae`).

## Convenções

Código, nomes e textos em português do Brasil.
