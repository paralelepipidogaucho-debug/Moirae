# Moirae para Owlbear Rodeo

Extensão do Owlbear Rodeo que mostra a ficha do personagem no token, adaptada a cada sistema do Moirae RPG. É uma cópia da extensão Morae, com o dado com estrela como ícone.

| Sistema | O que aparece no token |
| --- | --- |
| Mundo das Trevas clássico | Vampiro V20 e Idade das Trevas, Lobisomem W20, Mago M20, Changeling 2ª/C20, Demônio, Caçador, Aparição e Múmia |
| Mundo das Trevas 5ª edição | Vampiro V5, Lobisomem W5, Caçador H5 e Changeling |
| Crônicas das Trevas | Mortais, Vampiro Réquiem, Lobisomem Destituídos, Mago Despertar, Changeling Perdidos e Caçador Vigília |
| Vampiro: A Máscara V20 e A Idade das Trevas | 7 bolinhas de Vitalidade (Ileso, Contusão, Letal, Agravado), Força de Vontade e Pontos de Sangue, abaixo do token |
| D&D 5e (2014) e 5.5e (2024) | Vida, CA, deslocamento, percepção passiva e condições. A exaustão segue as regras da edição selecionada; no 2024, cada um dos 6 níveis aplica penalidade cumulativa nos testes de d20 e no deslocamento. Com 0 PV, salvaguardas contra a morte (3 sucessos e 3 falhas); falhas continuam visíveis após recuperar PV, até serem desmarcadas |
| Ano Um: Apocalipse | Tabela de saúde com 6 regiões do corpo |
| Mojubá | Axé, Ejó e as 4 condições |
| Tormenta20 | PV, Defesa, vida temporária e Pontos de Mana |
| Mutant: Ano Zero | 4 atributos, Pontos de Mutação e Podridão |
| Ficha livre · d100 | Barra de vida e um recurso |
| Oblívio RPG | Estresse nas 6 regiões do corpo |
| Ordem Paranormal | Vida, Defesa, PE e Sanidade |
| Chamado de Cthulhu | PV e barras de Sanidade e Pontos de Magia |

## Instalar

No perfil do Owlbear Rodeo, adicione uma extensão com o endereço https://paralelepipidogaucho-debug.github.io/Moirae/manifest.json e ative-a na sala. O projeto precisa estar público no Netlify, porque o Owlbear lê o manifesto sem login.

No painel, escolha primeiro o sistema e a edição e então abra a ficha do token. Use “Sistemas e edições” para voltar ao seletor.

## Tecnologias

HTML, CSS e JavaScript. SDK do Owlbear Rodeo empacotado localmente no projeto.

## Rodar localmente

```bash
netlify dev
```

Fora do Owlbear, a página inicial mostra uma demonstração com personagens de exemplo.

## Próximos passos

- Testar a gravação e o desenho no token em uma sala real do Owlbear Rodeo (Ja verificado).
- Fazer o botão de exportar link no site https://moirae-rpg-iasmim.yasmimfrancoliver.chatgpt.site/.
- Sincronizar com o Moirae RPG quando o site oferecer exportação ou compartilhamento da ficha.
