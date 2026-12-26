---
aula: 22
titulo: Animações com @keyframes
sub: Animações que rodam sozinhas: os quadros com @keyframes e o controle com a propriedade animation.
exemplo: index.html | estilo.css
roda: sim
tela: 460x200
espera: ● AO VIVO\s+Rádio da escola: programa do intervalo\.
estilo: .bola animation-name pular; .bola animation-duration 0.6s; .bola animation-iteration-count infinite; .bola animation-direction alternate; .carregando animation-timing-function linear; .aovivo animation-name piscar
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Diferenciar **transition** de **animation**.
2. Criar os quadros de uma animação com `@keyframes`.
3. Controlar duração, ritmo, repetições e sentido com `animation`.
4. Fazer efeitos comuns: pulo, carregando e piscar.

# Explicação
## Transition × animation
| | `transition` | `animation` |
|---|---|---|
| Começa | quando um estilo **muda** (hover, classe) | **sozinha**, ao abrir a página |
| Passos | início e fim | quantos quadros quiser |
| Repete | não | sim, até infinito |
|||
> [!note] Quadro-chave
> **Keyframe** quer dizer quadro-chave: como no desenho animado, você desenha os quadros principais e o navegador cria os do meio.

> [!tip] Quando usar
> Reação a um toque: `transition`. Algo que se mexe sozinho (carregando, aviso piscando): `animation`.

## @keyframes: os quadros
```css small
@keyframes pular {
  from {
    transform: translateY(0);
  }
  to {
    transform: translateY(-40px);
  }
}
```

`from` é o começo (0%) e `to` é o fim (100%).
||| <
Com porcentagens, há quantos quadros quiser:

```css small
@keyframes piscar {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.2; }
}
```

> [!goal] O nome é seu
> `pular`, `girar` e `piscar` são nomes inventados. É por eles que a `animation` chama os quadros.

## animation: tocar os quadros
```css small
.bola {
  animation: pular 0.6s ease-in-out
             infinite alternate;
}
```
||| <
| Parte | No exemplo |
|---|---|
| nome | `pular` |
| duração | `0.6s` |
| ritmo | `ease-in-out` |
| repetições | `infinite` |
| sentido | `alternate` |

Cada parte tem a sua propriedade: `animation-name`, `animation-duration`…

## Mais controles
| Propriedade | Valores |
|---|---|
| `animation-direction` | `normal`, `reverse`, `alternate` (vai e volta) |
| `animation-delay` | espera antes de começar: `1s` |
| `animation-fill-mode` | `forwards`: fica no último quadro |
| `animation-play-state` | `paused` ou `running` |
||| <
```css small
.aviso {
  animation:
    surgir 0.5s ease;
  animation-delay: 1s;
  animation-fill-mode:
    forwards;
}
```

> [!tip] Entrar e parar
> Para algo que aparece uma vez e fica: `animation: surgir 0.5s ease forwards;`

## Menos movimento
Algumas pessoas sentem tontura ou enjoo com animações. O celular e o computador têm uma opção para **reduzir o movimento**.

> [!note] Respeite a escolha
> Dentro de `@media (prefers-reduced-motion: reduce)`, use `animation: none`: a página continua funcionando, só sem o movimento.
|||
```css small
@media (prefers-reduced-motion:
        reduce) {
  * {
    animation: none;
  }
}
```

## Três receitas
```scheme
= Efeitos comuns | um @keyframes cada
Pulo | `translateY` + `alternate` | bola, seta "role"
Carregando | `rotate(360deg)` + `linear infinite` | círculo com uma borda colorida
Piscar | `opacity` 1 → 0.2 → 1 | "ao vivo", avisos
```
||| <
> [!goal] Com moderação
> Animação chama atenção. Uma ou duas por tela; mais que isso cansa e distrai.

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Animação** | mudança de estilo que roda sozinha, quadro a quadro |
| `@keyframes` | regra que define os quadros da animação |
| **Keyframe** | quadro-chave: um momento da animação |
| `from` / `to` | o começo (0%) / o fim (100%) |
| `animation` | atalho: nome, duração, ritmo, repetições, sentido |
| `infinite` | repete para sempre |
| `alternate` | vai e volta |
| `forwards` | fica parado no último quadro |

# Resumo esquematizado
## A aula em um slide
```scheme
= Animação | quadros + controle
`@keyframes nome` | `from` / `to` ou `0%` a `100%` | os quadros ;; `animation` | nome duração ritmo vezes sentido | no elemento ;; `infinite` | para sempre | `alternate` vai e volta
Transition | reage a mudança | 2 estados ;; Animation | sozinha | vários quadros ;; Cuidado | poucas por tela | `prefers-reduced-motion`
```

# No vsx
## Abra e rode o exemplo
{{passos}}

> [!tip] Experimente
> Troque `0.6s` por `2s` na bola e apague o `alternate`.
||| <
{{tela}}

## O coração do exemplo (1/5)
{{codigo:estilo.css:12-19}}
||| <
`@keyframes` descreve os **quadros** da animação.

`pular`: de (`from`) parada até (`to`) 40px para cima.

## O coração do exemplo (2/5)
{{codigo:estilo.css:20-26}}
||| <
`girar`: até uma volta inteira, 360 graus.

`piscar`: com porcentagens. Opaca no começo e no fim, quase sumida (0.2) no meio.

## O coração do exemplo (3/5)
{{codigo:estilo.css:28-37}}
||| <
`animation`: nome, duração, ritmo, repetições e sentido.

A bola pula em 0,6s, para sempre (`infinite`), indo e voltando (`alternate`).

## O coração do exemplo (4/5)
{{codigo:estilo.css:38-46}}
||| <
O carregando gira em 1s, com ritmo constante (`linear`).

O círculo de carregando tem só a borda de cima azul: girando, parece uma roda.

## O coração do exemplo (5/5)
{{codigo:estilo.css:47-51}}

{{codigo:13-18}}
||| <
O *AO VIVO* pisca a cada 1,5s, com a animação `piscar`.

Os três ficam lado a lado no `.palco`, encostados embaixo.

# Exercício
## Parte 1 · Complete
- a) os quadros de uma animação `crescer` de `scale(1)` a `scale(1.5)` ___
- b) usar `crescer` em 2s, repetindo 3 vezes ___
- c) repetir para sempre ___
- d) ir e voltar ___
- e) parar no último quadro ___
||| <
> [!tip] Lembre
> O atalho `animation` aceita as partes em quase qualquer ordem, mas o 1º tempo é a duração.

## Parte 2 · Placar ao vivo
Faça um placar de jogo com:

1. um selo "AO VIVO" piscando;
2. um ícone de bola que pula sem parar;
3. um círculo de carregando ao lado de "Atualizando…";
4. o placar surgindo da transparência ao abrir a página (`forwards`).

# Desafio
## Semáforo
Faça um semáforo com três círculos. Com animações de `6s` e porcentagens, acenda o verde, depois o amarelo, depois o vermelho, sem parar.
||| >
> [!tip] Dica
> Uma animação por luz, todas com `6s`: cada uma fica acesa numa faixa de porcentagens diferente (`0%–40%`, `40%–55%`, `55%–100%`).

{{proxima}}
