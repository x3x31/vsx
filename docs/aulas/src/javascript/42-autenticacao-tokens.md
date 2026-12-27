---
aula: 42
titulo: Integração com back-end e autenticação por tokens
sub: Entrar com usuário e senha, receber um token e usá-lo para pedir ao servidor o que só o dono pode ver.
exemplo: index.html | app.js | servidor.js | estilo.css
roda: sim
aguarde: 1500
tela: 520x330
acoes: #usuario=ana; #senha=0000; #senha Enter; #usuario=ana; #senha=1234; #senha Enter
espera: Portal do aluno\s+Olá, Ana!\s+Matemática: 8\s+Física: 9\.5\s+Sair\s+Conversa com o servidor\s+POST /login → 401\s+POST /login → 200\s+GET /notas → 200
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Explicar o papel do **front-end** e do **back-end**.
2. Diferenciar **autenticação** de **autorização**.
3. Fazer o **login** e receber um **token**.
4. Mandar o token no cabeçalho **`Authorization`**.
5. Tratar o token vencido e **sair** da conta com segurança.

# Explicação
## Front-end e back-end
O **front-end** é a parte que roda no **navegador**: a página, o JavaScript das aulas. Qualquer um pode abrir e ler esse código.

O **back-end** roda no **servidor**: guarda os dados num banco, confere as senhas e decide quem pode ver o quê.

Eles conversam por uma **API** (Aulas 38 a 41).
||| >
```term
navegador (front-end)
  página, app.js
     │ fetch: pedido HTTP
     ▼
servidor (back-end)
  API, regras, senhas
     │
     ▼
banco de dados
```

## Autenticação e autorização
- **Autenticação**: provar **quem você é**, com usuário e senha. Sem ela, o servidor responde **401** (Unauthorized).
- **Autorização**: o que você **pode** fazer, depois de entrar. Um aluno vê as próprias notas, mas não muda as notas. Sem permissão, o servidor responde **403** (Forbidden: proibido).
||| >
| Pergunta | Nome | Erro |
|---|---|---|
| quem é você? | autenticação | 401 |
| você pode? | autorização | 403 |

## O login e o token
No **login**, o front-end manda o usuário e a senha **uma vez**, com POST e por `https://`.

Se estiverem certos, o servidor devolve um **token**: um texto que prova que você já entrou, como a pulseira de um evento. Nos pedidos seguintes, vai o token, e **não** a senha.

O token tem **validade**: depois de um tempo, vence.
||| >
```term
1. POST /login
   { usuario, senha }
        ⇣
   200 { token: "eyJ1c2Vy..." }

2. GET /notas
   Authorization: Bearer eyJ1c2Vy...
        ⇣
   200 { Matemática: 8, ... }
```

## Por dentro do token
O formato mais usado é o **JWT** (JSON Web Token): três partes separadas por pontos.

A parte do meio é um JSON em **Base64**: um jeito de escrever qualquer dado só com letras, números, `+` e `/`. **Não** é segredo: o `atob` desfaz.

Quem garante o token é a **assinatura**: só o servidor sabe gerar. Um token mudado não passa.
||| >
```javascript
const token =
  "eyJ1c2Vy...ifQ.assinatura";

const meio = token.split(".")[0];
const dados = JSON.parse(atob(meio));
console.log(dados);
// { usuario: "ana",
//   exp: 1798771200000 }
```

## Mandar o token
O token vai no **cabeçalho** **`Authorization`**, com a palavra **`Bearer`** ("portador") antes: "quem traz este token sou eu".

Para não perder o token ao recarregar a página, guarde no **LocalStorage** (Aula 31). O **`sessionStorage`** funciona igual, mas esquece tudo quando a aba fecha.
||| >>
```javascript
const token =
  localStorage.getItem("token");

const r = await fetch(API + "/notas", {
  headers: {
    Authorization: "Bearer " + token,
  },
});
```

## Token vencido e sair
Com o token vencido ou falso, o servidor responde **401**. O front-end apaga o token e pede o login de novo.

**Sair** (logout) é apagar o token do navegador. Sem token, os pedidos protegidos voltam 401.
||| >
```javascript
if (r.status === 401) {
  localStorage.removeItem("token");
  mostrarLogin();
}

function sair() {
  localStorage.removeItem("token");
  mostrarLogin();
}
```

## O back-end de mentira
O vsx não tem servidor. No exemplo, o `servidor.js` **finge** ser o back-end `api.escola.test`:

- ele troca o `window.fetch` por uma função dele;
- os pedidos para `api.escola.test` vão para ela, que responde com um **`Response`** de verdade;
- os outros pedidos vão para a internet, como sempre.

O `app.js` não sabe disso: é o código que funcionaria com um servidor real.
||| >
```javascript
const fetchReal = window.fetch;

window.fetch = (url, op) =>
  String(url).startsWith(ESCOLA)
    ? backend(url, op)
    : fetchReal(url, op);

// resposta de verdade, feita aqui
new Response('{"nome":"Ana"}', {
  status: 200,
});
```

## Cuidados de segurança
| Faça | Por quê |
|---|---|
| use sempre `https://` | sem ele, a senha e o token viajam abertos |
| nunca guarde a senha no navegador | guarde só o token, que vence |
| confira tudo no back-end | o código do front-end pode ser mudado por qualquer um |
| não ponha segredos no token | o meio do JWT se lê com `atob` |
| use `textContent` com dados de fora | um `<script>` no `innerHTML` poderia roubar o token |

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Front-end / back-end** | a parte do navegador / a parte do servidor |
| **Autenticação** | provar quem você é (sem ela: 401) |
| **Autorização** | o que você pode fazer (sem ela: 403) |
| **Token** | texto que prova que você já entrou; tem validade |
| **JWT** | o formato de token mais usado: três partes com pontos |
| **Base64** | dados escritos só com letras, números, `+` e `/`; não é segredo |
| **Assinatura** | a parte do token que só o servidor sabe gerar |
| **`Authorization: Bearer`** | o cabeçalho que leva o token |
| **Logout** | sair: apagar o token |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= Os lados | quem faz o quê
Front-end | navegador | qualquer um lê o código ;; Back-end | servidor | confere senhas e regras ;; Erros | 401: quem é você? | 403: você não pode
= O token | a pulseira do evento
Login | POST com usuário e senha | uma vez só ;; Recebe | o token | guarde no LocalStorage ;; JWT | três partes | o meio se lê com `atob`
```

## A aula em um slide (2/2)
```scheme
= Usar o token | nos pedidos protegidos
Cabeçalho | `Authorization: "Bearer " + token` | em todo pedido ;; Vencido | 401 | apague e peça o login ;; Sair | `removeItem("token")` | logout
= Segurança | o mínimo
`https://` | sempre | senha e token protegidos ;; Senha | nunca guardada | só o token ;; Regras | no back-end | o front-end pode ser mudado
```

# No vsx
## Abra e rode o exemplo
{{passos}}

Entre com o usuário `ana` e a senha `1234`. Teste também uma senha errada e veja a **conversa com o servidor**.
|||
{{tela}}

## O coração do exemplo (1/13)
O formulário de login, o painel escondido (`hidden`) e a lista da conversa. O servidor de mentira carrega **antes** do `app.js`.
||| >>
{{codigo:16-27}}

## O coração do exemplo (2/13)
No `servidor.js`: o token leva o usuário e a validade (`exp`), em Base64, mais a "assinatura".
||| >>
{{codigo:servidor.js:23-29}}

## O coração do exemplo (3/13)
Ainda no `servidor.js`: os pedidos para `api.escola.test` vão para o back-end de mentira.
||| >>
{{codigo:servidor.js:87-94}}

## O coração do exemplo (4/13)
No `app.js`, todo pedido passa por `pedir`, que anota o método, a rota e o status na conversa.
||| >>
{{codigo:app.js:27-35}}

## O coração do exemplo (5/13)
**Login**: o usuário e a senha vão com POST, em JSON.
||| >>
{{codigo:app.js:37-44}}

## O coração do exemplo (6/13)
Senha errada: o 401 vira um erro com a mensagem do servidor. Certa: o token e o nome são **guardados**.
||| >>
{{codigo:app.js:45-52}}

## O coração do exemplo (7/13)
As notas são **protegidas**: o pedido leva o token no cabeçalho `Authorization`.
||| >>
{{codigo:app.js:54-62}}

## O coração do exemplo (8/13)
Token vencido ou falso: 401. O front-end sai da conta e pede para entrar de novo.
||| >>
{{codigo:app.js:63-68}}

## O coração do exemplo (9/13)
Com as notas na mão, a saudação usa o nome guardado, e cada par matéria e nota vira um item.
||| >>
{{codigo:app.js:70-79}}

## O coração do exemplo (10/13)
A lista troca os itens, o aviso some, e o formulário dá lugar ao painel.
||| >>
{{codigo:app.js:80-84}}

## O coração do exemplo (11/13)
**Sair** apaga o token e o nome, e mostra o login de novo.
||| >>
{{codigo:app.js:86-92}}

## O coração do exemplo (12/13)
No envio: entra e mostra o painel. Qualquer erro, de senha ou de rede, aparece no aviso.
||| >>
{{codigo:app.js:94-104}}

## O coração do exemplo (13/13)
Ao abrir a página, se já houver um token guardado, o painel aparece direto, sem pedir a senha.
||| >>
{{codigo:app.js:106-115}}

# Exercício
## Parte 1 · Responda
- a) A senha certa, mas o aluno tenta mudar a própria nota. É 401 ou 403? ___
- b) Por que o token, e não a senha, vai em todos os pedidos? ___
- c) Dá para ler o usuário de dentro de um JWT sem a senha? Como? ___
- d) Qual o nome do cabeçalho que leva o token? E a palavra antes dele? ___
- e) O que o front-end faz quando recebe 401 num pedido protegido? ___
- f) Por que conferir as regras no back-end, e não só no front-end? ___

## Parte 2 · O cliente no console
Crie `cliente.js` na pasta do exemplo. A primeira linha, **`import "./servidor.js";`** (Aula 35), liga o servidor de mentira.

1. Login com a senha errada: mostre o erro.
2. Login certo: guarde o token e mostre o usuário que está **dentro** dele.
3. Peça as notas com o token.
4. Peça as notas com o token falso `"abc"`.
||| <
```term
Login errado (401):
usuário ou senha errados
Login certo!
Dentro do token: ana
Matemática: 8
Física: 9.5
Token falso: 401
```

# Desafio
## O token forjado
Crie `tokenVale(token)` no front-end: lê o `exp` de dentro do token e diz se ainda vale.

1. Teste com o token do login e com um **vencido**, montado por você: `btoa(JSON.stringify({ usuario: "ana", exp: 0 })) + ".x"`.
2. Peça as notas com o vencido.
3. Monte um token **forjado**, com `exp` no futuro, e peça as notas.

O que o resultado do 3 mostra sobre o nosso servidor de mentira?
||| <
```term
Token do login vale? true
Token vencido vale? false
Notas com o vencido: 401
Notas com o forjado: 200
```

{{proxima}}
