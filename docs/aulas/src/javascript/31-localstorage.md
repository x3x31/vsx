---
aula: 31
titulo: Armazenamento local com LocalStorage
sub: Guardar dados no próprio navegador para que continuem lá depois de fechar e abrir a página.
exemplo: index.html | app.js | estilo.css
roda: sim
tela: 480x320
acoes: #limpar; #campo=Estudar JSON; #campo Enter; #campo=Treinar DOM; #campo Enter
espera: Minhas tarefas\s+Guardar\s+Estudar JSON\s+Treinar DOM\s+2 guardadas\s+Limpar tudo
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Explicar o que é o **LocalStorage** e quando usar.
2. Guardar, ler e apagar com `setItem`, `getItem`, `removeItem` e `clear`.
3. Guardar objetos e arrays usando **JSON**.
4. Carregar os dados guardados quando a página abre.

# Explicação
## O problema: a página esquece
Tudo o que o JavaScript guarda em variáveis fica na **memória** e **some** quando a página é recarregada ou fechada.

O **LocalStorage** (armazenamento local) é um espaço do navegador onde a página guarda dados que **continuam lá**: depois de recarregar, de fechar a aba e até de desligar o computador.

Cada site tem o seu espaço, que outros sites não enxergam.
||| >
```term
sem LocalStorage
  marca 3 tarefas → recarrega
  → a lista volta vazia

com LocalStorage
  marca 3 tarefas → guarda
  → recarrega → lê
  → as 3 tarefas continuam
```

## Guardar e ler: setItem e getItem
O LocalStorage guarda pares **chave → valor**, como um objeto.

**`setItem`** recebe a chave e o valor e guarda; se a chave já existe, troca o valor.

**`getItem`** recebe a chave e lê o valor. Se a chave não existe, devolve **`null`**.

Os dois são métodos do objeto `localStorage`.
||| >>
```javascript
localStorage.setItem("nome", "Rafa");
localStorage.setItem("tema", "escuro");

const nome = localStorage.getItem("nome");
console.log(nome);   // Rafa

const x = localStorage.getItem("cor");
console.log(x);      // null
```

## Apagar: removeItem e clear
**`removeItem`** recebe a chave e apaga aquele par.

**`clear()`** apaga **tudo** o que este site guardou.

Os dados também ficam visíveis para quem usa o navegador: no Chrome do computador, em F12 › Application › Local Storage.
||| >>
```javascript
localStorage.removeItem("tema");
console.log(
  localStorage.getItem("tema"));  // null

localStorage.clear();
// não sobra nada deste site
```

## Só guarda texto
O LocalStorage guarda **só texto**. Um número volta como texto, e um array vira um texto estranho.

Para guardar **objetos e arrays**, use o **JSON** da Aula 30:

- para guardar, `JSON.stringify`;
- para ler, `JSON.parse`.
||| >>
```javascript
// número volta como texto
localStorage.setItem("pontos", 10);
const p = localStorage.getItem("pontos");
console.log(p + 1);   // "101"

// array: com JSON
const lista = ["a", "b"];
localStorage.setItem("lista",
  JSON.stringify(lista));
```

## Ler com segurança
Na **primeira vez**, a chave não existe e o `getItem` dá `null`. Um `JSON.parse(null)` devolve `null`, e o programa quebra ao usar `.push` ou `.forEach`.

Por isso, a função de ler devolve um **valor inicial** quando não há nada guardado, como um array vazio.
||| >>
```javascript
function carregar() {
  const t =
    localStorage.getItem("lista");
  // nada guardado? começa vazio
  return t ? JSON.parse(t) : [];
}

const itens = carregar();
itens.push("novo");   // sempre funciona
```

## O ciclo: carregar, mudar, salvar
Toda página com LocalStorage segue o mesmo ciclo:

1. ao abrir, **carrega** e mostra o que estava guardado;
2. a cada mudança, **salva** o estado novo;
3. **mostra** de novo.

Assim, a tela e o que está guardado nunca ficam diferentes.
||| >
```term
abre a página
  → carregar() → mostrar()

a pessoa muda algo
  → carregar()
  → muda o array
  → salvar()
  → mostrar()
```

## LocalStorage: pode e não pode
| Pode guardar | Não guarde |
|---|---|
| preferências: tema, tamanho da letra | senhas |
| rascunhos e listas pessoais | dados de cartão |
| o progresso num jogo | dados pessoais de outras pessoas |
|||
> [!tip] Limite
> Cada site tem cerca de 5 MB. Os dados ficam só **neste navegador**: no celular ou em outro computador, a lista é outra.

> [!note] sessionStorage
> O **sessionStorage** funciona igual, mas apaga tudo quando a aba é fechada.

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **LocalStorage** | espaço do navegador que guarda dados entre visitas |
| **setItem** | guarda um par chave → valor |
| **getItem** | lê o valor da chave (`null` se não existe) |
| **removeItem / clear** | apaga um par / apaga tudo do site |
| **Persistência** | os dados continuarem depois de fechar a página |
| **sessionStorage** | igual ao LocalStorage, mas some ao fechar a aba |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= LocalStorage | o navegador lembra
Guardar | `setItem("chave", valor)` | troca se já existe ;; Ler | `getItem("chave")` | `null` se não existe ;; Apagar | `removeItem` · `clear` | um par · tudo
= Objetos e arrays | com JSON
Guardar | `JSON.stringify` | vira texto ;; Ler | `JSON.parse` | volta a ser array ;; Primeira vez | `t ? JSON.parse(t) : []` | começa vazio
```

## A aula em um slide (2/2)
```scheme
= Cuidados | os enganos mais comuns
Número volta como texto | `"10" + 1` dá `"101"` | use `Number` ;; Parse do null | quebra no `.push` | devolva um valor inicial ;; Dado secreto | qualquer um no navegador lê | nunca guarde senhas
```

# No vsx
## Abra e rode o exemplo
{{passos}}

> [!tip] Experimente
> Guarde duas tarefas e toque em Executar de novo: elas continuam lá. O Limpar tudo apaga.
|||
{{tela}}

## O coração do exemplo (1/6)
Um formulário para a tarefa, a lista, a contagem e o botão de limpar.
||| >>
{{codigo:10-16}}

## O coração do exemplo (2/6)
`CHAVE` é o nome do par no LocalStorage. `carregar` lê o texto e faz o `parse`; na primeira vez, devolve um array vazio.
||| >>
{{codigo:app.js:5-14}}

## O coração do exemplo (3/6)
`salvar` transforma o array em texto JSON e guarda.
||| >>
{{codigo:app.js:16-20}}

## O coração do exemplo (4/6)
`mostrar` sempre parte do que está **guardado**: esvazia a lista e cria um `li` por tarefa.
||| >>
{{codigo:app.js:22-33}}

## O coração do exemplo (5/6)
No envio: carregar, acrescentar, salvar e mostrar. É o ciclo do slide.
||| >>
{{codigo:app.js:35-43}}

## O coração do exemplo (6/6)
O Limpar apaga a chave. A última linha mostra, ao abrir, o que já estava guardado.
||| >>
{{codigo:app.js:45-52}}

# Exercício
## Parte 1 · O que aparece?
As linhas rodam em ordem, num site com o LocalStorage vazio. Escreva o resultado de cada uma.

- a) `localStorage.getItem("nivel")` ___
- b) `setItem("nivel", 3)`, depois `getItem("nivel") + 1` ___
- c) `setItem("cores", ["azul"])`, depois `getItem("cores")` ___
- d) `setItem("cores", JSON.stringify(["azul"]))`, depois o `JSON.parse` do `getItem` ___
- e) `removeItem("nivel")`, depois `getItem("nivel")` ___
- f) a página é recarregada: `getItem("cores")` ___

## Parte 2 · Tema que fica
Crie no vsx uma página com um botão "Tema escuro" que liga e desliga a classe `escuro` no `body`.

1. A cada clique, guarde no LocalStorage se o tema escuro está ligado.
2. Ao abrir a página, leia e aplique o tema guardado.
3. Mostre num parágrafo o tema atual.
||| >
```term
Tema escuro
Tema atual: escuro
```
<p class="muted">Depois de um clique. Rode de novo: continua escuro.</p>

# Desafio
## Placar que não zera
Crie um placar de dois times, com botões de +1, que **guarda os pontos** num objeto no LocalStorage.

- Ao abrir, o placar volta como estava.
- Um botão "Novo jogo" apaga a chave e zera.
- Mostre também quantas vezes a página foi aberta, guardando um contador.

### Antes de entregar, confira
- [ ] Usei `JSON.stringify` e `JSON.parse` no objeto?
- [ ] Na primeira vez, o placar começa em 0 a 0?
||| <
```term
Azul 3 x 2 Verde
Aberta 4 vezes
```

{{proxima}}
