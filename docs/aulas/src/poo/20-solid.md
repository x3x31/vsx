---
aula: 20
titulo: Princípios SOLID
sub: Cinco conselhos para classes fáceis de mudar, de testar e de reaproveitar.
exemplo: relatorios.ts
roda: sim
espera: Total: R\$ 350\.00\ntotal;350\n\{"total":350,"itens":2\}\nGuardado: total;350
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Dizer o que cada letra do **SOLID** quer dizer.
2. Reconhecer, num código, o **sinal** de cada problema.
3. Consertar o código com **interfaces** e classes menores.
4. **Receber as dependências** pelo construtor.

# Explicação
## Cinco conselhos
**SOLID** é o nome de cinco princípios de projeto orientado a objetos, reunidos por Robert C. Martin. Cada letra é um princípio.

Eles não são regras de compilador: são **conselhos** para o código continuar fácil de **mudar** quando o sistema cresce.
||| >
| Letra | Princípio |
|---|---|
| **S** | responsabilidade única |
| **O** | aberto e fechado |
| **L** | substituição de Liskov |
| **I** | segregação de interfaces |
| **D** | inversão de dependência |

## S: responsabilidade única
**Uma classe deve ter um só motivo para mudar.** A classe ao lado calcula, formata **e** mostra: se o formato mudar, ou se o relatório for para um arquivo, é ela que muda.

O sinal do problema: classe **enorme**, com métodos de assuntos diferentes, e um nome vago como `Gerenciador` ou `Sistema`.
||| >
```typescript
// faz tudo: três motivos para mudar
class Relatorio {
  total(): number { /* calcula */ }
  emTexto(): string { /* formata */ }
  emCsv(): string { /* formata */ }
  mostrar(): void { /* exibe */ }
}
```

## S: o conserto
Divida pelos **motivos de mudança**: uma classe calcula, outra formata, outra envia.

Cada uma fica **pequena** e com um nome claro. Mudar o formato não mexe no cálculo, e um erro no envio não esconde um erro na conta.
||| >
```typescript
class Resumo {
  total(): number { /* ... */ }
}
class Texto {
  gerar(r: Resumo) { /* ... */ }
}
class NaTela {
  enviar(t: string) { /* ... */ }
}
```

## O: aberto e fechado
**Aberto para extensão, fechado para modificação**: um recurso novo deve entrar como código **novo**, sem mexer no que já funciona.

O sinal do problema: um `if` ou `switch` que **cresce** a cada novidade. O conserto: uma **interface**, e uma classe nova para cada caso.
||| >
```typescript
// cada formato novo mexe aqui
if (tipo === "texto") { /* ... */ }
else if (tipo === "csv") { /* ... */ }

// melhor: cada formato é uma classe
interface Formato {
  gerar(r: Resumo): string;
}
class Json implements Formato {
  gerar(r: Resumo) { /* ... */ }
}
```

## L: substituição de Liskov
Proposto por Barbara Liskov: **a filha deve poder ficar no lugar da mãe sem surpresas**. Quem usa uma `Ave` não pode quebrar ao receber um `Pinguim`.

O sinal do problema: a filha **lança erro** ou **ignora** um método da mãe. O conserto: rever a família, separando quem voa numa interface `Voadora`.
||| >
```typescript
class Ave {
  voar(): string { return "voando"; }
}
// surpresa: quebra quem usa Ave
class Pinguim extends Ave {
  voar(): string {
    throw new Error("não voo");
  }
}
```

## I: segregação de interfaces
**Muitas interfaces pequenas são melhores que uma grande.** Ninguém deve ser obrigado a implementar o que não usa.

Uma impressora simples teria que escrever `digitalizar` e `enviarFax` só para lançar erro. Com contratos pequenos, cada classe implementa só o que **faz**.
||| >
```typescript
interface Maquina {  // grande
  imprimir(): void;
  digitalizar(): void;
  enviarFax(): void;
}

interface Impressora {  // pequena
  imprimir(): void;
}
interface Scanner {
  digitalizar(): void;
}
```

## D: inversão de dependência
**Dependa de abstrações, não de classes concretas.** O `Gerador` não cria a sua saída com `new NaTela()`: ele **recebe** qualquer `Saida` pelo construtor.

Receber as peças de fora se chama **injeção de dependência**. Trocar a tela por um arquivo, ou por uma saída falsa num teste, não muda nada no `Gerador`.
||| >
```typescript
class Gerador {
  constructor(
    private formato: Formato,
    private saida: Saida,
  ) {}
}

new Gerador(new Texto(),
  new NaTela());
new Gerador(new Csv(),
  new NaMemoria());
```

## Sinais no código
Os princípios são **guias**, não leis: um programa pequeno não precisa de dez interfaces. Use-os quando o código **dói** para mudar.

A tabela ao lado ajuda a ligar o **sintoma** ao princípio que o resolve.
||| >
| Sintoma | Princípio |
|---|---|
| classe enorme, de tudo um pouco | S |
| `if` que cresce a cada novidade | O |
| filha que lança "não suportado" | L |
| métodos vazios só para compilar | I |
| `new` de peças dentro da classe | D |

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **SOLID** | cinco princípios de projeto orientado a objetos |
| **Responsabilidade única** | um só motivo para a classe mudar |
| **Aberto e fechado** | estender com código novo, sem mudar o antigo |
| **Substituição de Liskov** | a filha no lugar da mãe, sem surpresas |
| **Segregação de interfaces** | contratos pequenos, só com o que se usa |
| **Inversão de dependência** | depender de interfaces, não de classes concretas |
| **Injeção de dependência** | receber as peças pelo construtor |
| **Abstração** | interface ou classe abstrata: o que, sem o como |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= SOLID | cinco conselhos de projeto
S | um motivo para mudar | divida a classe ;; O | estender sem modificar | uma classe por caso ;; L | a filha no lugar da mãe | sem lançar "não suportado"
I | interfaces pequenas | só o que se usa ;; D | depender de interfaces | receber pelo construtor ;; Uso | quando dói mudar | não em todo programa
```

## A aula em um slide (2/2)
```scheme
= Sinais | o sintoma e o conserto
`if` por tipo | cresce sem parar | interface e classes ;; `new` dentro | peça presa | injete pelo construtor ;; Classe "Sistema" | faz de tudo | uma classe por assunto
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
{{saida}}

## O coração do exemplo (1/11)
Cada venda é um objeto simples, descrito por uma interface.
||| >>
{{codigo:4-7}}

## O coração do exemplo (2/11)
**S**: o `Resumo` só calcula, e guarda as vendas.
||| >>
{{codigo:9-13}}

## O coração do exemplo (3/11)
O total e a quantidade. Nada de formatar ou mostrar aqui.
||| >>
{{codigo:15-22}}

## O coração do exemplo (4/11)
**O**: o contrato `Formato`, e o texto que o cumpre.
||| >>
{{codigo:24-33}}

## O coração do exemplo (5/11)
O CSV é outra classe que cumpre o mesmo contrato.
||| >>
{{codigo:34-38}}

## O coração do exemplo (6/11)
Um terceiro formato entrou sem mudar nenhuma linha das outras classes.
||| >>
{{codigo:39-46}}

## O coração do exemplo (7/11)
**I**: o contrato `Saida` tem um método só. A tela o cumpre.
||| >>
{{codigo:48-56}}

## O coração do exemplo (8/11)
A memória também cumpre `Saida`, guardando os textos.
||| >>
{{codigo:57-62}}

## O coração do exemplo (9/11)
**D**: o `Gerador` recebe o formato e a saída de fora, sem nenhum `new`.
||| >>
{{codigo:64-74}}

## O coração do exemplo (10/11)
**L**: qualquer `Formato` serve no lugar do outro, no mesmo laço.
||| >>
{{codigo:76-88}}

## O coração do exemplo (11/11)
Trocar a tela pela memória não mexeu no `Gerador`: é o que um teste faria.
||| >>
{{codigo:90-94}}

# Exercício
## Parte 1 · Qual princípio? (1/2)
Para cada situação, diga **qual letra** do SOLID foi desrespeitada.

- a) A classe `Loja` cadastra produtos, calcula o frete, manda e-mail e gera o PDF da nota. ___
- b) Para cada forma de pagamento nova, alguém acrescenta um `case` no `switch` de `pagar()`. ___
- c) `class Quadrado extends Retangulo`, mas mudar a largura do quadrado também muda a altura, e quem usava `Retangulo` erra a área. ___

## Parte 1 · Qual princípio? (2/2)
Continue.

- d) A interface `Funcionario` tem `programar()`, `vender()` e `dirigir()`, e o vendedor escreve `programar() { }` vazio. ___
- e) Dentro de `Pedido`, o construtor faz `this.banco = new MySql()`, e o teste precisa de um banco de verdade. ___
- f) Qual dos consertos usa **injeção de dependência**? ___

## Parte 2 · Descontos abertos
Crie no vsx o arquivo `desconto.ts`. A interface `Desconto` tem `aplicar(valor): number` e `nome`.

1. Classes `SemDesconto`, `Cupom` (porcentagem), `Fidelidade` (valor fixo) e `BlackFriday` (30%).
2. Um laço aplica cada uma a uma compra de R$ 200, **sem nenhum `if`** de tipo.
||| >
```term
Sem desconto: R$ 200.00
Cupom 10%: R$ 180.00
Fidelidade R$ 15: R$ 185.00
Black Friday 30%: R$ 140.00
```

# Desafio
## Avisos para o cliente
O `Notificador` **recebe** os canais (`Canal`: `enviar(destino, texto)`) e o `Modelo` de mensagem pelo construtor. `Email` e `Sms` cumprem `Canal`.

Para testar sem mandar nada de verdade, use um `CanalFalso` que só guarda.

### Antes de entregar, confira
- [ ] Nenhum `new Email()` dentro do `Notificador`?
- [ ] O modelo da mensagem fica numa classe à parte?
||| >
```term
[e-mail] ana@escola.com: Pedido 7 saiu
[SMS] 9999-1111: Pedido 7 saiu
Teste guardou 2 avisos
```

{{proxima}}
