---
aula: 9
titulo: Tipos de campos e atributos do input
sub: email, password, number, date, range, color, radio, checkbox e outros; value, min, max, checked, readonly e disabled.
exemplo: corrida.html
roda: sim
tela: 500x410
espera: Clube de corrida\s+E-mail\s+Senha\s+Nascimento\s+Km por semana\s+Nível \(1 a 5\)\s+Cor da camiseta\s+Tamanho:\s*P\s*M\s*G\s+Quero receber avisos\s+Cadastrar
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Escolher o **tipo** certo de `input` para cada dado.
2. Limitar números com `min`, `max` e `step`.
3. Criar grupos de **opções**: `radio` (uma) e `checkbox` (várias).
4. Usar os atributos `value`, `checked`, `readonly` e `disabled`.

# Explicação
## Por que o tipo importa
O atributo `type` muda o **campo** e o **teclado**:

- no celular, `email` mostra o teclado com **@**, e `number`, o teclado de **números**;
- `date` abre um **calendário**; `color`, um seletor de **cores**;
- o navegador **confere** o formato antes de enviar (aula 11).
|||
| `type` | Para que |
|---|---|
| `text` | texto de uma linha |
| `email` | e-mail |
| `password` | senha: mostra ●●● |
| `tel` | telefone |
| `url` | endereço de site |
| `search` | campo de busca |

## Números: number e range
```html small
<input type="number" name="km"
       min="0" max="100" value="10">
<input type="range" name="nivel"
       min="1" max="5" value="3">
```
||| <
| Atributo | Quer dizer |
|---|---|
| `min` / `max` | o menor e o maior valor |
| `step` | o **passo**: `step="0.5"` aceita 7,5 |
| `value` | o valor que já vem no campo |

> [!tip] range
> É um **controle deslizante**: bom quando o número exato importa pouco, como volume e nível.

## Datas, horas e cores
| `type` | O que abre |
|---|---|
| `date` | um calendário: dia, mês e ano |
| `time` | horas e minutos |
| `datetime-local` | data e hora juntas |
| `month` / `week` | um mês / uma semana |
| `color` | um seletor de cores; o valor é `#2e3477` |

> [!note] O visual muda
> Cada navegador e cada celular desenha o calendário do seu jeito. O valor enviado é sempre no mesmo formato: `2025-03-14`.

## Uma opção: radio
O `radio` (de *radio button*, os botões dos rádios antigos) deixa escolher **só uma** opção de um grupo. O grupo é formado pelo **mesmo `name`**:

```html small
<input type="radio" id="p" name="tam"
       value="P">
<label for="p">P</label>
<input type="radio" id="m" name="tam"
  value="M"
       checked>
<label for="m">M</label>
```
||| <
- `name` igual: marcar um **desmarca** os outros.
- `value`: o que é **enviado**: `tam=M`.
- `checked`: a opção que já vem **marcada**.

> [!goal] Sem value, vai "on"
> Sem `value`, o servidor recebe `tam=on` e não sabe qual tamanho foi escolhido.

## Várias opções: checkbox
O `checkbox` (caixa de marcar) **liga ou desliga** sozinho. Em grupo, deixa marcar **várias**:

```html small
<input type="checkbox"
  id="avisos"
       name="avisos">
<label for="avisos">
  Quero receber avisos
</label>
```
|||
```html small
<input type="checkbox"
       name="dia" value="seg">
<input type="checkbox"
       name="dia" value="qua">
```

Marcados os dois, vai `dia=seg&dia=qua`.

> [!tip] radio ou checkbox?
> "Escolha **uma**": `radio`. "Marque **quantas quiser**" ou "concordo": `checkbox`.

## Outros tipos e atributos
| | Para que |
|---|---|
| `type="file"` | escolher um **arquivo** do aparelho |
| `type="hidden"` | dado **escondido** enviado junto (um código, por exemplo) |
| `readonly` | dá para ver e enviar, mas **não editar** |
| `disabled` | campo **desligado**: cinza e **não é enviado** |
| `size` | a largura do campo, em letras |
| `autocomplete` | deixa o navegador sugerir o que já foi digitado |

> [!note] Booleanos de novo
> `checked`, `readonly` e `disabled` são **atributos booleanos**: basta escrever o nome.

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| `type` | o tipo do campo; muda o visual e o teclado |
| `min` / `max` / `step` | menor valor / maior valor / o passo |
| `value` | o valor que vem no campo e que é enviado |
| `radio` | escolhe **uma** opção do grupo (mesmo `name`) |
| `checkbox` | caixa de marcar: liga e desliga |
| `checked` | já vem marcado |
| `readonly` / `disabled` | só leitura / desligado (não é enviado) |
| **Controle deslizante** | o `range`: escolhe um valor arrastando |

# Resumo esquematizado
## A aula em um slide
```scheme
= `<input type="…">` | o tipo certo = teclado certo + conferência
Texto | `text` `email` `password` `tel` `url` `search` ;; Números | `number` `range` | `min` `max` `step` `value` ;; Datas e cores | `date` `time` `color` | o visual depende do aparelho
Uma opção | `radio` | mesmo `name`, `value` diferente ;; Várias | `checkbox` | `checked` já marcado ;; Estados | `readonly` · `disabled` | desligado não é enviado
```

# No vsx
## Abra e rode o exemplo
{{passos}}
|||
{{tela}}

## O coração do exemplo (1/3)
{{codigo:32-40}}
||| <
`number`: só aceita números, de `min` a `max`.

`value` é o valor que já vem preenchido.

## O coração do exemplo (2/3)
{{codigo:41-49}}
||| <
`range`: um controle deslizante, de 1 a 5.

Ele começa no 3.

## O coração do exemplo (3/3)
{{codigo:58-70}}
||| <
`radio`: escolhe **uma** opção do grupo. `checked` deixa o M já marcado.

Os três `radio` têm o mesmo `name="tam"`: marcar um desmarca os outros.

# Exercício
## Parte 1 · Qual type?
- a) a data da prova ___
- b) o CPF da pessoa (só números, sem conta) ___
- c) a nota de 0 a 10, de meio em meio ponto ___
- d) "Turno: manhã, tarde ou noite" ___
- e) "Quais esportes você pratica?" ___
- f) a cor favorita ___
- g) o número da matrícula, que aparece mas não pode ser mudado ___

## Parte 2 · Pesquisa da cantina
Crie `pesquisa.html` com um formulário de pesquisa:

1. **Turma** (`text`) e **Idade** (`number`, de 14 a 20);
2. **Quantas vezes por semana usa a cantina?** com `range` de 0 a 5;
3. **Lanche favorito**: `radio` com 3 opções, uma já marcada;
4. **O que deveria ter mais?**: `checkbox` com 3 opções;
5. botão **Enviar pesquisa**.
|||
> [!tip] Confira
> No `radio`, marque uma opção e depois outra: a primeira tem de **desmarcar** sozinha. Se não desmarcar, os `name` estão diferentes.

# Desafio
## Agendamento
Crie `agendar.html` para marcar horário no laboratório:

1. **Data** e **Horário** (`time`, das 7h às 17h: `min="07:00" max="17:00"`);
2. **Quantas pessoas** (`number`, de 1 a 4);
3. **Laboratório**: `radio` com Lab 1 e Lab 2;
4. **Código da turma**: campo `readonly` com o valor `INFO-1A`;
5. botão **Agendar**.
|||
> [!goal] O que observar
> Tente digitar no campo `readonly`: não muda. Troque para `disabled` e veja que ele fica cinza.

{{proxima}}
