---
aula: 23
titulo: Camadas e responsabilidades
sub: Separar o programa em apresentação, negócio e dados, para mudar uma parte sem mexer nas outras.
exemplo: main.ts | negocio/conta.ts | negocio/servico-contas.ts | dados/repositorio.ts | apresentacao/tela.ts
roda: sim
espera: Transferência de R\$ 50\.00: ok\nAna: R\$ 50\.00 · Leo: R\$ 70\.00\nErro: saldo insuficiente\nErro: conta 9 não existe
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Reconhecer código com **responsabilidades misturadas**.
2. Separar o programa nas camadas de **apresentação**, **negócio** e **dados**.
3. Respeitar a **direção** das dependências entre as camadas.
4. **Montar** as camadas no `main.ts` e trocar uma delas sem mexer nas outras.

# Explicação
## Tudo misturado
No código ao lado, a mesma função **mostra** mensagens, **decide** a regra do saldo e **grava** os dados.

Se a tela virar uma página web, ou se os dados forem para um banco, essa função inteira tem de ser reescrita. E testar a regra do saldo obriga a passar pela tela.

É a **responsabilidade única** (aula 20), agora no tamanho do programa inteiro.
||| >
```typescript
function transferir(de, para, v) {
  const a = contas.get(de);
  if (v > a.saldo) {
    console.log("Sem saldo!");
    return;
  }
  a.saldo -= v;
  contas.get(para).saldo += v;
  localStorage.setItem("contas",
    JSON.stringify([...contas]));
  console.log("Feito!");
}
```

## Três camadas
Uma **camada** é um grupo de classes com **uma responsabilidade** no programa. A divisão mais comum tem três:

- **Apresentação**: conversa com o usuário (tela, console, página).
- **Negócio**: as **regras** do sistema (saldo, limite, prazo).
- **Dados**: guarda e busca (memória, arquivo, banco).
||| >>
```term
┌────────────────────────────────┐
│ Apresentação: Tela (mostra)    │
└───────────────┬────────────────┘
                ▼ usa
┌────────────────────────────────┐
│ Negócio: ServicoContas (regras)│
└───────────────┬────────────────┘
                ▼ usa
┌────────────────────────────────┐
│ Dados: Repositorio (guarda)    │
└────────────────────────────────┘
```

## A direção das setas
Cada camada **só conhece a de baixo**: a apresentação chama o negócio, o negócio chama os dados. Nunca o contrário.

Por isso, o negócio **não usa `console.log`**: quem fala com o usuário é a apresentação. O negócio só **devolve** valores ou **lança** erros.

Assim, a mesma regra serve para o console, para uma página e para um aplicativo.
||| >
| Camada | Pode usar | Não pode |
|---|---|---|
| apresentação | negócio | dados direto |
| negócio | dados | tela, `console` |
| dados | o modelo | regras, tela |

## A camada de dados
A camada de dados tem os **repositórios**: classes que só **guardam** e **buscam** objetos, sem nenhuma regra.

O negócio conhece só a **interface** `Repositorio` (a inversão de dependência, aula 20). Hoje os dados ficam num `Map`; amanhã, num banco, e o negócio nem fica sabendo.
||| >
```typescript
export interface Repositorio {
  buscar(n: number):
    Conta | undefined;
  salvar(c: Conta): void;
}

export class RepositorioMemoria
  implements Repositorio {
  // guarda num Map
}
```

## A camada de negócio
O **serviço** reúne as **regras**: conferir se a conta existe, se há saldo, e só então mexer nos valores e salvar.

Quando uma regra não passa, ele **lança** um erro com a mensagem. Não decide **como** mostrar: isso é da apresentação.
||| >
```typescript
export class ServicoContas {
  constructor(
    private repo: Repositorio) {}

  transferir(de: number,
    para: number, v: number) {
    const a = this.conta(de);
    if (v > a.saldo)
      throw new Error("sem saldo");
    // muda e salva
  }
}
```

## A camada de apresentação
A **tela** recebe o pedido do usuário, chama o serviço e **mostra** o resultado. É ela que tem o `try`/`catch` e os `console.log`.

Formatar o dinheiro (`R$ 50.00`) também é da apresentação: o negócio trabalha com números.
||| >
```typescript
export class Tela {
  transferir(de: number,
    para: number, v: number) {
    try {
      this.servico.transferir(
        de, para, v);
      console.log("ok");
    } catch (e) {
      // mostra a mensagem
    }
  }
}
```

## Montar as camadas
O **`main.ts`** monta as camadas **de baixo para cima**: cria o repositório, entrega ao serviço, entrega o serviço à tela.

É o único lugar que conhece as classes **concretas**. Trocar a memória por um banco é mudar **uma linha** aqui.

Uma variação famosa é o **MVC** (_Model-View-Controller_, modelo, visão e controlador), muito usado em sites e aplicativos.
||| >
```typescript
// dados
const repo =
  new RepositorioMemoria();
// negócio
const servico =
  new ServicoContas(repo);
// apresentação
const tela = new Tela(servico);

tela.transferir(1, 2, 50);
```

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Camada** | grupo de classes com uma responsabilidade no programa |
| **Apresentação** | conversa com o usuário: mostra e recebe |
| **Negócio** | as regras do sistema |
| **Dados** | guarda e busca os objetos |
| **Repositório** | classe que só guarda e busca, sem regras |
| **Serviço** | classe que reúne as regras de um assunto |
| **MVC** | modelo, visão e controlador: uma variação das camadas |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= Camadas | cada uma com uma responsabilidade
Apresentação | `Tela` | mostra, recebe e trata erros ;; Negócio | `ServicoContas` | regras e `throw` ;; Dados | `Repositorio` | guarda e busca
Direção | só a de baixo | nunca o contrário ;; Montar | `main.ts` | de baixo para cima ;; Trocar | uma linha no `main.ts` | o resto não muda
```

## A aula em um slide (2/2)
```scheme
= Cuidados | os enganos mais comuns
`console.log` no negócio | prende à tela | lance um erro ;; Regra no repositório | espalha as regras | só guarde e busque ;; Tela usando dados | pula o negócio | passe pelo serviço
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
{{saida}}

## O coração do exemplo (1/14)
O modelo é a conta, usada pelas três camadas.
||| >>
{{codigo:negocio/conta.ts}}

## O coração do exemplo (2/14)
**Dados**: o contrato do repositório.
||| >>
{{codigo:dados/repositorio.ts:6-9}}

## O coração do exemplo (3/14)
Hoje, os dados ficam num `Map`.
||| >>
{{codigo:dados/repositorio.ts:11-23}}

## O coração do exemplo (4/14)
**Negócio**: o serviço recebe o repositório pela interface.
||| >>
{{codigo:negocio/servico-contas.ts:1-11}}

## O coração do exemplo (5/14)
Achar a conta, ou lançar um erro.
||| >>
{{codigo:negocio/servico-contas.ts:13-20}}

## O coração do exemplo (6/14)
As regras da transferência, sem nenhum `console.log`.
||| >>
{{codigo:negocio/servico-contas.ts:22-30}}

## O coração do exemplo (7/14)
Só depois das regras os saldos mudam e são salvos.
||| >>
{{codigo:negocio/servico-contas.ts:31-35}}

## O coração do exemplo (8/14)
O saldo de uma conta.
||| >>
{{codigo:negocio/servico-contas.ts:37-40}}

## O coração do exemplo (9/14)
**Apresentação**: a tela recebe o serviço e formata o dinheiro.
||| >>
{{codigo:apresentacao/tela.ts:1-12}}

## O coração do exemplo (10/14)
A tela chama o serviço e mostra o "ok".
||| >>
{{codigo:apresentacao/tela.ts:14-21}}

## O coração do exemplo (11/14)
O `catch` fica aqui: a tela decide como mostrar o erro.
||| >>
{{codigo:apresentacao/tela.ts:22-28}}

## O coração do exemplo (12/14)
Os saldos, formatados.
||| >>
{{codigo:apresentacao/tela.ts:30-36}}

## O coração do exemplo (13/14)
O `main.ts` importa as três camadas.
||| >>
{{codigo:1-10}}

## O coração do exemplo (14/14)
Monta de baixo para cima e usa só a tela.
||| >>
{{codigo:12-22}}

# Exercício
## Parte 1 · Qual camada?
Diga em qual camada cada trecho deve ficar.

- a) `if (idade < 18) throw new Error("menor de idade")` ___
- b) `console.log(\`Bem-vindo, ${nome}!\`)` ___
- c) `this.alunos.set(a.matricula, a)` ___
- d) `const n = Number(entrada.value)` (ler o que o usuário digitou) ___
- e) `valor.toFixed(2).replace(".", ",")` ___
- f) Calcular a multa de um atraso ___

## Parte 2 · Estoque em camadas
Crie no vsx a pasta `estoque` com `dados/repositorio.ts`, `negocio/servico-estoque.ts`, `apresentacao/tela.ts` e `main.ts`.

1. O serviço tem `entrada(nome, qtd)` e `saida(nome, qtd)`, que lança um erro se faltar.
2. A tela mostra cada operação e trata os erros.
||| >
```term
Entrada: 10 Caneta
Saída: 4 Caneta
Erro: só há 6 Caneta
Estoque: Caneta 6
```

# Desafio
## Trocar as pontas
Use o `ServicoContas` do exemplo **sem mudar nada nele**. Crie um `RepositorioContado` (conta as gravações) e uma `TelaCsv` (mostra as contas em CSV: `número;titular;saldo`).

Monte as camadas novas no `main.ts` e faça uma transferência.

### Antes de entregar, confira
- [ ] O `servico-contas.ts` ficou igual ao do exemplo?
- [ ] Só o `main.ts` sabe quais classes concretas foram usadas?
||| >
```term
1;Ana;50.00
2;Leo;70.00
Gravações: 2
```

{{proxima}}
