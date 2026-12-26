---
aula: 12
titulo: Elementos semânticos
sub: header, nav, main, section, article, aside e footer dão nome a cada região da página.
exemplo: noticia.html
roda: sim
tela: 520x400
espera: Jornal da Escola\s+Início \| Esportes \| Cultura\s+Time de vôlei vai à final\s+Publicado em 12/05\s+A semifinal\s+O time venceu por 3 sets a 1\.\s+Leia também: tabela do campeonato\.\s+Jornal da Escola · 2025
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Explicar o que é **semântica** no HTML.
2. Dividir a página em **regiões**: `header`, `nav`, `main` e `footer`.
3. Diferenciar `article`, `section` e `aside`.
4. Montar o esqueleto semântico de uma página de notícia.

# Explicação
## O que é semântica
**Semântica** é o **significado**. Uma tag semântica diz **o que** aquela parte é: um cabeçalho, um menu, o conteúdo principal.

Na tela, essas tags **não mudam nada**: o texto aparece igual. Quem ganha são:

- o **leitor de tela**, que pula direto para o menu ou para o conteúdo;
- os **buscadores**, que entendem qual é o texto principal;
- **quem lê o código**, que acha cada parte pelo nome.
|||
```scheme
= Página semântica
header | o topo: logo, título
nav | o menu
main | o conteúdo principal
footer | o rodapé
```

## O topo e o rodapé: header e footer
`<header>` é o **cabeçalho**: logo, nome do site, às vezes o menu. `<footer>` é o **rodapé**: direitos, contato, links finais.

```html small
<header>
  <h1>Jornal da Escola</h1>
</header>
…
<footer>
  <p>Jornal da Escola · 2025</p>
</footer>
```
|||
> [!note] Não confunda
> `header` é a **região** do topo. `head` é a **cabeça** do documento, com `title` e `meta`, que não aparece. `h1` é um **título**.

> [!tip] Também dentro de article
> Um `article` pode ter o seu `header` (título e data) e o seu `footer` (autor).

## O menu e o principal: nav e main
`<nav>` (*navigation*) agrupa os **links principais** de navegação:

```html small
<nav>
  <a href="#">Início</a> |
  <a href="#">Esportes</a>
</nav>
```
|||
`<main>` é o **conteúdo principal**: o que muda de uma página para outra. Fica fora dele o que se repete (topo, menu, rodapé).

> [!goal] Um main por página
> Só **um** `main` visível por página. E nem todo grupo de links é `nav`: só a navegação **principal**.

## article, section e aside
| Tag | É | Exemplo |
|---|---|---|
| `article` | um conteúdo que faz **sentido sozinho**: dá para copiar para outro site | notícia, post, comentário, card de produto |
| `section` | uma **parte** de algo maior, com seu título | capítulos, abas, "A semifinal" |
| `aside` | algo **ao lado**, ligado ao assunto, mas não essencial | "Leia também", glossário, publicidade |

> [!tip] Teste do article
> Pergunte: "isto, sozinho, num outro site, faz sentido?" Se sim, é `article`.

## Como tudo se encaixa
```scheme
header | h1 + nav
v
# main
article | h2 · time · section (h3 + p) ;; aside | Leia também
v
footer | Jornal da Escola · 2025
```
|||
> [!note] E a data?
> ```html
> <time datetime="2025-05-12">
>   12/05
> </time>
> ```
> Mostra **12/05** e guarda a data completa num formato que programas entendem.

> [!goal] Seção tem título
> Toda `section` deveria começar com um título (`h2`, `h3`). Sem título, talvez seja só um `div` (próxima aula).

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Semântica** | o significado: a tag diz o que a parte é |
| `header` / `footer` | cabeçalho / rodapé (da página ou de um artigo) |
| `nav` | os links principais de navegação |
| `main` | o conteúdo principal; um por página |
| `article` | conteúdo que faz sentido sozinho |
| `section` | parte de algo maior, com título |
| `aside` | conteúdo ao lado, ligado ao assunto |
| `time` | uma data ou hora, com `datetime` para programas |
| **Região** | cada grande área da página: topo, menu, principal, rodapé |

# Resumo esquematizado
## A aula em um slide
```scheme
= HTML semântico | a tag diz **o que** a parte é; o visual não muda
Topo e fim | `header` · `footer` | não confundir com `head` ;; Navegação | `nav` | só os links principais ;; Principal | `main` | um por página
Sozinho | `article` | notícia, post, comentário ;; Parte | `section` | sempre com título ;; Ao lado | `aside` | "Leia também"
```

# No vsx
## Abra e rode o exemplo
{{passos}}
|||
{{tela}}

## O coração do exemplo (1/3)
{{codigo:22-32}}
||| <
`main`: o conteúdo principal, um por página. `article`: um conteúdo que faz sentido sozinho, como uma notícia.

`time` marca uma data; o `datetime` a escreve no formato que o computador entende.

## O coração do exemplo (2/3)
{{codigo:33-40}}
||| <
`section`: uma parte do artigo, com o seu título.

## O coração do exemplo (3/3)
{{codigo:42-47}}
||| <
`aside`: algo ao lado, ligado ao assunto.

> [!tip] Repare
> Na tela, nada indica onde começa o `main` ou o `aside`. A diferença está no **código**: com CSS, cada região ganha cor e posição.

# Exercício
## Parte 1 · Qual tag?
- a) o logotipo e o nome do site, no topo ___
- b) a lista de links Início, Cursos, Contato ___
- c) "© 2025 Escola Técnica · Fale conosco" ___
- d) uma receita completa num site de culinária ___
- e) dentro da receita, a parte "Modo de preparo" ___
- f) ao lado da receita: "Receitas parecidas" ___
- g) tudo o que muda de uma página para outra ___

## Parte 2 · Página de um evento
Crie `evento.html` sobre um evento da escola, com:

1. `header` com o `h1` e um `nav` de 3 links;
2. `main` com um `article` sobre o evento: `h2`, a data em `time` e duas `section` (**Programação** e **Inscrições**), cada uma com `h3`;
3. um `aside` com um aviso;
4. `footer` com o nome da escola.

# Desafio
## De div para semântica
Esta página só usa `div`. Reescreva com as tags semânticas certas:

```html small
<div class="topo"><h1>Blog da Turma</h1></div>
<div class="menu"><a href="#">Posts</a></div>
<div class="conteudo">
  <div class="post"><h2>Visita ao museu</h2><p>…</p></div>
  <div class="post"><h2>Feira de livros</h2><p>…</p></div>
</div>
<div class="lateral">Posts mais lidos</div>
<div class="rodape">Turma 1A · 2025</div>
```

## De div para semântica: dicas
> [!goal] O que observar
> O nome da classe dá a pista (`topo`, `menu`, `rodape`). Cada **post** faz sentido sozinho.

{{proxima}}
