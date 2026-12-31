# Moirae para Owlbear Rodeo

Extensão do Owlbear Rodeo que mostra a ficha do personagem no token, adaptada a cada sistema do Moirae RPG. É uma cópia da extensão Morae, com o dado com estrela como ícone.

| Sistema | O que aparece no token |
| --- | --- |
| Vampiro: A Máscara e A Idade das Trevas | 7 bolinhas de Vitalidade (Ileso, Contusão, Letal, Agravado), Força de Vontade e Pontos de Sangue, abaixo do token |
| D&D 5e | Vida e CA. Com vida temporária, a barra fica envolta em azul |
| Ano Um: Apocalipse | Tabela de saúde com 6 regiões do corpo |
| Mojubá | Axé, Ejó e as 4 condições |
| Ordem Paranormal e Chamado de Cthulhu | Barra de vida, como na extensão original |

## Instalar

No perfil do Owlbear Rodeo, adicione uma extensão com o endereço `[https://paralelepipidogaucho-debug.github.io/Moirae/manifest.json](https://paralelepipidogaucho-debug.github.io/Moirae/manifest.json e ative-a na sala. O projeto precisa estar público no Netlify, porque o Owlbear lê o manifesto sem login.

## Tecnologias

HTML, CSS e JavaScript sem etapa de build, SDK do Owlbear Rodeo (via esm.sh) e uma Netlify Function para importar fichas do MaxRPG.

## Rodar localmente

```bash
netlify dev
```

Fora do Owlbear, a página inicial mostra uma demonstração com personagens de exemplo.

## Próximos passos

- Testar a gravação e o desenho no token em uma sala real do Owlbear Rodeo (ainda não verificado).
- Conferir a importação com uma ficha real do MaxRPG.
- Sincronizar com o Moirae RPG quando o site oferecer exportação ou compartilhamento da ficha. Hoje a ligação é pelo resumo colado.
