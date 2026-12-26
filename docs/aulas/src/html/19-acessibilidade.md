---
aula: 19
titulo: Acessibilidade e atributos ARIA
sub: Páginas que todos conseguem usar: com teclado, com leitor de tela, com pouca visão. O HTML certo primeiro; o ARIA quando ele não basta.
exemplo: inscricao.html
roda: sim
tela: 500x320
espera: Pular para o conteúdo\s+Início \| Monitores\s+Inscrição na monitoria\s+Matrícula\s*8 números, como 20250123\.\s+✕\s*Inscrever\s+Vagas abertas: 12
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Explicar o que é **acessibilidade** e para quem ela serve.
2. Revisar o que o HTML já faz por ela: semântica, `alt`, `label`, títulos.
3. Usar os atributos **ARIA** `aria-label`, `aria-describedby`, `aria-hidden` e `aria-live`.
4. Testar uma página só com o **teclado**.

# Explicação
## Para quem é a acessibilidade
**Acessibilidade** é fazer a página funcionar para **todas as pessoas**:

- quem não enxerga e usa **leitor de tela** (lê a página em voz alta);
- quem tem **pouca visão** e aumenta a letra;
- quem não usa mouse: navega pelo **teclado**;
- quem não ouve: precisa de **legendas**;
- quem está com o braço quebrado, ao sol, com internet lenta.
|||
> [!goal] É lei
> No Brasil, a **Lei Brasileira de Inclusão** (Lei 13.146/2015) exige sites acessíveis. As regras técnicas mais usadas são as **WCAG**, do W3C, a organização que cuida dos padrões da web.

> [!tip] Bom para todos
> Legenda ajuda no ônibus sem fone; contraste ajuda ao sol; `label` ajuda a tocar no campo pequeno.

## O HTML certo faz quase tudo
Revisão das aulas anteriores:

| Faça | Aula |
|---|---|
| `lang="pt-BR"` no `html` (e `lang` nos trechos em outro idioma) | 01, 18 |
| títulos em ordem: um `h1`, depois `h2`, `h3` | 02 |
| texto de link que diz o destino (não "clique aqui") | 04 |
| `alt` em toda imagem (`alt=""` se for enfeite) | 05 |
| `th` e `caption` nas tabelas | 07 |
| `label` ligado a cada campo | 08 |
| `header`, `nav`, `main`, `footer` | 12 |
| legendas (`track`) nos vídeos | 14 |

## O que é ARIA
**ARIA** (*Accessible Rich Internet Applications*) é um conjunto de atributos que dão **informação a mais** ao leitor de tela. Eles **não mudam** nada na tela.

```html small
<nav aria-label="Menu principal">
```
||| <
> [!goal] A primeira regra do ARIA
> **Não use ARIA** se uma tag HTML já faz o serviço. Um `<button>` de verdade é melhor que um `<div role="button">`: já funciona com teclado e leitor de tela.

> [!note] role
> O atributo `role` (papel) diz o que um elemento **é**: `role="img"` no `svg` da aula 17, por exemplo.

## Dar nome: aria-label
`aria-label` dá um **nome** a quem não tem texto, como um botão só com ícone:

```html small
<button aria-label="Limpar matrícula">
  <span aria-hidden="true">✕</span>
</button>
```
||| <<
- Sem o `aria-label`, o leitor diria só "botão" (ou "vezes", lendo o ✕).
- `aria-hidden="true"` **esconde** do leitor o que é só enfeite, como o ícone. Na tela, continua aparecendo.

> [!tip] Também em menus
> Com dois `nav` na página, `aria-label` diferencia: "Menu principal", "Links do rodapé".

## Ligar à dica: aria-describedby
`aria-describedby` liga um campo a um texto que o **explica**. O leitor lê o rótulo e depois a dica:

```html small
<label for="mat">Matrícula</label>
<input id="mat" name="mat" required
       aria-describedby="dica-mat">
<p id="dica-mat">
  8 números, como 20250123.
</p>
```
||| <
O leitor diz: "Matrícula, obrigatório, campo de texto. 8 números, como 20250123."

> [!note] O valor é um id
> `aria-describedby` recebe o `id` do texto, como o `for` do `label`.

## Avisos que mudam: aria-live
Quando o JavaScript **muda** um texto (um aviso, um total), quem não enxerga não percebe. `aria-live` faz o leitor **anunciar** a mudança:

```html small
<p aria-live="polite" id="aviso"></p>
```
||| <
| Valor | Quando avisa |
|---|---|
| `polite` | quando a pessoa **parar** o que está ouvindo |
| `assertive` | **na hora**, interrompendo; só para urgências |

> [!tip] Exemplo
> "Produto adicionado ao carrinho", "Senha incorreta", "Vagas abertas: 12".

## Teste com o teclado
Tire a mão do mouse e use só:

- **Tab**: vai para o próximo link, campo ou botão; **Shift + Tab**: volta;
- **Enter**: segue o link ou aperta o botão; **Espaço**: marca a caixa.

Confira: dá para chegar em **tudo**? Dá para ver **onde** está o foco?
|||
> [!goal] Pular para o conteúdo
> O primeiro link da página, `Pular para o conteúdo`, leva direto ao `main` (`href="#conteudo"`). Quem usa teclado não precisa passar pelo menu inteiro em toda página.

> [!note] Outras ferramentas
> O **Lighthouse** do Chrome (F12 › Lighthouse) dá uma nota de acessibilidade e lista os problemas.

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Acessibilidade** | a página funciona para todas as pessoas |
| **Leitor de tela** | programa que lê a página em voz alta |
| **WCAG** | as regras de acessibilidade do W3C |
| **ARIA** | atributos que informam o leitor de tela; não mudam a tela |
| `aria-label` | o nome de quem não tem texto |
| `aria-describedby` | liga o campo ao texto que o explica (`id`) |
| `aria-hidden` | esconde do leitor de tela o que é enfeite |
| `aria-live` | anuncia quando um texto muda |
| **Foco** / **Tab** | quem recebe o teclado / a tecla que passa o foco adiante |

# Resumo esquematizado
## A aula em um slide
```scheme
= Acessibilidade | todas as pessoas conseguem usar
HTML certo | `lang` · títulos · `alt` · `label` | semântica primeiro ;; ARIA | informação a mais | não muda a tela ;; Regra 1 | tag HTML antes de ARIA | `button`, não `div`
`aria-label` | nome do botão de ícone | `aria-hidden` no enfeite ;; `aria-describedby` | dica do campo | recebe um `id` ;; `aria-live` | anuncia mudanças | teste com Tab e Enter
```

# No vsx
## Abra e rode o exemplo
{{passos}}

> [!tip] Experimente
> Num computador, aperte **Tab** várias vezes: o foco passa pelo link de pular, o menu, o campo e os botões.
|||
{{tela}}

## O coração do exemplo (1/2)
{{codigo:28-36}}
||| <
O `aria-describedby` liga o campo à dica: ao chegar no campo, o leitor de tela lê também *8 números, como 20250123*.

## O coração do exemplo (2/2)
{{codigo:38-46}}
||| <
O botão ✕ mostra só o ícone, mas o leitor de tela diz **Limpar matrícula**. O ícone tem `aria-hidden` para não ser lido como "vezes".

# Exercício
## Parte 1 · Ache os problemas
```html small
<html>
<body>
  <h3>Bem-vindo</h3>
  <img src="logo.png">
  <p>Para ver os cursos, <a href="cursos.html">clique aqui</a>.</p>
  E-mail <input type="email" name="email">
  <div onclick="enviar()">Enviar</div>
  <button><span>🔍</span></button>
</body>
</html>
```

Liste **seis** problemas de acessibilidade e como corrigir cada um.

## Parte 2 · Corrija a página
Reescreva a página da Parte 1, em `corrigida.html`, sem nenhum dos problemas:

1. `lang`, título na ordem certa e `alt` na imagem;
2. link com texto que diz o destino;
3. `label` no e-mail, com uma dica ligada por `aria-describedby`;
4. botão de verdade para Enviar e `aria-label` no botão da lupa.
|||
> [!tip] Confira com o teclado
> Execute e use só o **Tab** e o **Enter**: todos os controles precisam ser alcançados.

# Desafio
## Auditoria
Escolha uma página que você fez nesta disciplina e confira cada item da tabela **O HTML certo faz quase tudo**.

Anote o que estava faltando, corrija e, se tiver um computador com Chrome, rode o **Lighthouse** antes e depois.
|||
> [!goal] O que observar
> A maior parte da acessibilidade vem de **HTML bem escrito**. O ARIA entra só onde o HTML não alcança.

{{proxima}}
