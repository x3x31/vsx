---
aula: 1
titulo: A evolução do desenvolvimento de software
sub: Do high-code ao loop engineering, dez estilos de criar software e a pergunta que atravessa todos eles, quem escreve e quem confere.
exemplo: media.ts
roda: sim
espera: Ana: 8\.0 \(aprovado\)\nRui: 5\.0 \(recuperação\)\nLia: 9\.0 \(aprovado\)
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Descrever os **dez estilos** de desenvolvimento, do **high-code** ao **loop engineering**.
2. Dizer, em cada estilo, **quem escreve** o código e qual é o **papel da pessoa**.
3. Explicar por que o **vibe coding** é um alerta, e não um modelo a seguir.
4. Reconhecer o que **nunca mudou**: quem entende o problema, confere e responde pelo resultado.

# Explicação
## A pergunta da aula
Desde os primeiros computadores, a forma de criar software mudou muitas vezes. Cada mudança é um **estilo de desenvolvimento**: um jeito de dividir o trabalho entre a **pessoa** e a **máquina**.

Para comparar os estilos, vamos usar sempre as mesmas perguntas, e o mesmo problema: **calcular a média das notas de um aluno**.
||| >
> [!goal] A régua de todos os estilos
> 1. **Quem escreve** o código?
> 2. Qual é o **papel da pessoa**?
> 3. **Quem confere** se está certo?
> 4. **Quem responde** pelo resultado?

## A linha do tempo
Dez estilos em pouco mais de setenta anos: os quatro primeiros **antes da IA**, dois em que a **IA ajuda** e quatro com **agentes**. Um estilo novo **não apaga** o anterior: o high-code continua o mais usado. O 7 aparece tracejado porque é um **alerta**.
<img class="shot" src="img/linha-do-tempo.svg" alt="Linha do tempo com os dez estilos de desenvolvimento, de 1950 a 2026">

## 1 · High-code
**High-code** (muito código) é a programação tradicional: a pessoa escreve **cada linha**, testa e corrige. É o que você fez em Portugol, JavaScript e TypeScript.

O nome surgiu nos anos 2010, para diferenciar do low-code. **"High" não é "alto nível"**: quer dizer *muito código escrito à mão*. Um programa em TypeScript usa uma linguagem de alto nível **e** é high-code.
||| >>
<img class="shot" src="img/high-code.svg" alt="Editor de código com a função media escrita à mão">

## 2 · RAD (1/2)
**RAD** (*Rapid Application Development*, desenvolvimento rápido de aplicações) chegou nos anos 1990 com ferramentas como o **Visual Basic** (1991) e o **Delphi** (1995).

A pessoa **desenha a tela**: arrasta caixas e botões da **paleta de componentes** para o **formulário** e ajusta cada um no **Object Inspector** (nome, texto, tamanho). A ferramenta gera o código da tela.
||| >>
<img class="shot" src="img/rad.svg" alt="Janela do Delphi com a paleta de componentes, o Object Inspector e um formulário com notas e o botão Calcular">

## 2 · RAD (2/2)
O que a ferramenta não adivinha é a **regra**. A pessoa escreve só o **evento**, o que acontece quando algo ocorre na tela: aqui, o clique no botão Calcular (`OnClick`).

No Delphi, a linguagem é o **Object Pascal**. O RAD é o avô do low-code: muita coisa pronta e só a regra escrita à mão.
||| >>
```pascal
procedure TForm1.btnCalcularClick(
  Sender: TObject);
var
  m: Double;
begin
  m := (StrToFloat(edtN1.Text) +
        StrToFloat(edtN2.Text) +
        StrToFloat(edtN3.Text)) / 3;
  lblMedia.Caption :=
    FormatFloat('0.0', m);
end;
```

## 3 · Low-code
**Low-code** (pouco código), termo criado pela consultoria Forrester em 2014: a **plataforma** monta telas, banco e fluxos com blocos visuais, e a pessoa escreve **só o que falta**, em fórmulas curtas.

Ao lado, a média é uma **fórmula** na barra `fx`, parecida com as de planilha. Ganha-se velocidade; perde-se liberdade, e o sistema fica **preso** à plataforma.
||| >>
<img class="shot" src="img/low-code.svg" alt="Plataforma low-code com controles, a tela do app e a fórmula da média na barra fx">

## 4 · No-code
**No-code** (sem código): a plataforma faz tudo, e a pessoa **configura** dados, telas e regras em menus. Exemplos: **Bubble**, **Glide**, **Webflow**. O nome se popularizou por volta de 2019–2020.

Ao lado, a média é um campo do tipo **cálculo** e a situação é uma **regra** escolhida em menus. Bom para protótipos; quando a regra foge do que a plataforma oferece, **não há** como programar a saída.
||| >>
<img class="shot" src="img/no-code.svg" alt="Criador de apps sem código com a tabela de alunos, o campo Média do tipo cálculo, a regra da situação e a prévia no celular">

## 5 · Programação assistida por IA
Em 2021, o **GitHub Copilot** passou a **sugerir a próxima linha** enquanto a pessoa digita, como o corretor do celular, só que para código.

O comentário e o começo da função bastam para a sugestão aparecer, **em cinza**. A pessoa **aceita** (Tab) ou **recusa** (Esc): a IA é um **assistente**, e a pessoa decide cada linha.
||| >>
<img class="shot" src="img/assistida.svg" alt="Editor com a sugestão da IA em cinza e as teclas Tab para aceitar e Esc para recusar">

## 6 · Programação por conversa
Em novembro de 2022, o **ChatGPT** popularizou a **conversa**: a pessoa descreve o que quer num **prompt** (o pedido em linguagem natural), a IA responde com o código, e a pessoa **copia e cola** no projeto.

O código nasce **fora** do projeto: a IA não vê os outros arquivos, e cabe à pessoa encaixar, ajustar e testar.
||| >>
<img class="shot" src="img/conversa.svg" alt="Janela de chat com o pedido da função de média e a resposta da IA com o código e o botão Copiar">

## 7 · Vibe coding (1/3)
**Vibe coding** (programar "na vibe"), termo de **Andrej Karpathy** em fevereiro de 2025: pedir em linguagem solta e **aceitar o que vier sem ler**, só olhando se "parece funcionar".

Ao lado, um gerador de apps por IA: o pedido "faz um sistema de notas aí", um "show, publica!" e o app no ar. A média de 8, 7 e 9 deu **293**, e ninguém percebeu.
||| >>
<img class="shot" src="img/vibe.svg" alt="Gerador de apps por IA com a conversa e a prévia do app mostrando Média: 293">

## 7 · Vibe coding (2/3)
O erro estava no código que ninguém leu: as notas chegam do formulário como **texto**, e o `+` **junta** os textos em vez de somar.

`"8" + "7" + "9"` vira o texto `"879"`, e `"879" / 3` dá **293**, em vez de 8.
||| >>
```js
// gerado e aceito sem ler
const n1 = campo1.value; // "8"
const n2 = campo2.value; // "7"
const n3 = campo3.value; // "9"
const m = (n1 + n2 + n3) / 3;
```
```term
Média: 293
```

## 7 · Vibe coding (3/3)
Quem não lê, **não vê** o erro, e quem usa o sistema recebe a média errada.

Por isso o vibe coding entra na aula como **alerta**: pode servir para um brinquedo descartável, **nunca** para um sistema que alguém vai usar.
||| >
> [!fora] Os riscos
> - Erros que ninguém viu
> - Falhas de segurança
> - Código que ninguém da equipe entende
> - Ninguém sabe dizer **por que** funciona

## 8 · Agentic coding
Em 2025 chegaram os **agentes de código**, como o **OpenCode**, o Claude Code e o Codex: a IA **lê o projeto**, **edita os arquivos** e **roda comandos**, como os testes.

A pessoa passa a **dirigir**: pede, acompanha cada passo, **aprova** a edição e **revisa** o resultado. É o estilo que vamos usar na disciplina.
||| >>
<img class="shot" src="img/agente.svg" alt="Terminal do agente lendo e editando src/media.ts, pedindo permissão e rodando os testes">

## 9 · Spec-driven development
**Spec-driven development** (desenvolvimento guiado por especificação), que ganhou força em 2025: antes de pedir o código, a pessoa escreve a **spec**, o documento que diz **o que** o sistema faz e **como saber** se está certo.

O agente planeja e implementa **a partir da spec**, e a pessoa confere cada etapa. O pedido vago do vibe coding vira um **contrato**.
||| >>
<img class="shot" src="img/spec.svg" alt="Editor com a pasta specs e o arquivo spec.md com os critérios de aceitação">

## 10 · Loop engineering (1/2)
**Loop engineering** (engenharia de laços), termo de 2026, ainda em formação: a pessoa monta um **laço** em que o agente trabalha **sozinho** até cumprir o objetivo.

Ao lado, o laço tenta a tarefa, roda os testes, corrige o que falhou e **para** quando os testes passam. No fim, a pessoa **revisa** o que mudou.
||| >>
<img class="shot" src="img/loop.svg" alt="Terminal com o loop do agente: volta 1 com teste falhando, volta 2 com testes passando e a parada">

## 10 · Loop engineering (2/2)
O trabalho da pessoa é definir o **objetivo**, a **verificação** automática (os testes) e a **condição de parada**, inclusive um **limite** de voltas, para o laço nunca rodar para sempre.

O laço pode ser um script de poucas linhas. Veremos isso no Módulo 12.
||| >>
```sh
# até 5 voltas: tenta, testa, para
for volta in 1 2 3 4 5; do
  opencode run "Próxima tarefa"
  npm test && break
done
```

## O que nunca mudou
A cada estilo, a máquina escreveu **mais**, e o esforço da pessoa saiu de **digitar** para **especificar** e **verificar**.

Mas a régua continua a mesma: em todos os dez estilos, quem **entende o problema**, quem **garante que funciona** e quem **responde pelo resultado** é a **pessoa**. A regra da disciplina: **se você não sabe explicar, não entrega**.
||| >
| Estilo | Quem escreve |
|---|---|
| High-code, RAD | a pessoa (com ajuda da ferramenta) |
| Low-code, no-code | a plataforma |
| Assistida, conversa | a IA sugere, a pessoa cola |
| Agentic, spec, loop | o agente, dirigido pela pessoa |

# Vocabulário
## Palavras da aula (1/2) {.compact}
| Termo | O que quer dizer |
|---|---|
| **Estilo de desenvolvimento** | jeito de dividir o trabalho entre pessoa e máquina |
| **High-code** | código escrito à mão, linha por linha |
| **RAD** | desenvolvimento rápido: desenhar a tela, escrever o evento |
| **Componente** | peça pronta da tela (caixa, botão), arrastada da paleta para o formulário |
| **Evento** | algo que acontece na tela, como um clique |
| **Low-code** | plataforma visual com pouco código, em fórmulas |
| **No-code** | plataforma configurada sem escrever código |

## Palavras da aula (2/2) {.compact}
| Termo | O que quer dizer |
|---|---|
| **Assistente de IA** | sugere código; a pessoa decide cada linha |
| **Prompt** | o pedido em linguagem natural para a IA |
| **Vibe coding** | aceitar o código da IA sem ler: um alerta |
| **Agente** | IA que lê, edita arquivos e roda comandos |
| **Spec** | documento do que o sistema faz e de como conferir |
| **Loop engineering** | agente em laço até o objetivo, com parada definida |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= Antes da IA | a pessoa ou a ferramenta escreve
High-code | anos 1950 | tudo à mão ;; RAD | anos 1990 | desenha a tela ;; Low-code | 2014 | blocos + fórmulas
No-code | anos 2010 | só configura ;; Assistida | 2021 | IA sugere a linha ;; Conversa | 2022 | copia e cola
```

## A aula em um slide (2/2)
```scheme
= Com agentes | a pessoa dirige e confere
Vibe coding | 2025 | aceita sem ler: alerta ;; Agentic | 2025 | lê, edita, roda ;; Spec-driven | 2025 | a spec é o contrato
Loop | 2026 | laço com parada ;; O que mudou | menos digitar | mais verificar ;; O que não mudou | a pessoa responde | se não explica, não entrega
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
{{saida}}

## O coração do exemplo (1/4)
O exemplo é o estilo **high-code**: tudo à mão. O tipo `Aluno` e a turma com três alunos.
||| >>
{{codigo:1-11}}

## O coração do exemplo (2/4)
A função `media` soma as notas e **recusa** nota fora de 0 a 10, o cuidado que faltou no vibe coding.
||| >>
{{codigo:13-22}}

## O coração do exemplo (3/4)
Para cada aluno, a média e a situação: 6 ou mais é aprovado.
||| >>
{{codigo:24-27}}

## O coração do exemplo (4/4)
`toFixed(1)` mostra a média com uma casa decimal, e o `console.log` escreve a linha.
||| >>
{{codigo:28-32}}

# Exercício
## Parte 1 · Qual é o estilo? (1/2)
Diga o estilo de cada situação:

- a) A professora monta o app da feira só configurando telas e campos ___
- b) O aluno pede "faz um site de jogos" e publica sem abrir o código ___
- c) O agente lê o projeto, edita dois arquivos e roda os testes ___
||| >
> [!goal] Use a régua
> Em cada item, pergunte:
> - **Quem escreve** o código?
> - Alguém **leu** o resultado?

## Parte 1 · Qual é o estilo? (2/2)
Continue:

- d) O programador arrasta um botão para a tela e escreve o que o clique faz ___
- e) A equipe escreve os critérios de aceitação antes de pedir ao agente ___
- f) A aluna digita um comentário e aperta Tab para aceitar a linha sugerida ___
||| >
> [!tip] Os dez estilos
> High-code · RAD · low-code · no-code · assistida por IA · por conversa · vibe coding · agentic coding · spec-driven · loop engineering

## Parte 2 · O diário de bordo
No vsx, na pasta do exemplo, crie a pasta `docs` e, nela, o arquivo `diario.md`. Ele vai acompanhar você na disciplina inteira.

Escreva a primeira entrada: em que estilos você **já** programou e qual é o mais novo para você. Use a prévia do Markdown para conferir.
||| >>
```md
# Diário de bordo

## Aula 01 · A evolução
- Estilos que já usei:
- Estilo mais novo para mim:
- Uma dúvida:
```

# Desafio
## O mesmo pedido em três estilos
Escolha uma função nova para a agenda escolar: **calcular a frequência** do aluno (presenças ÷ aulas).

Escreva, no `diario.md`, o pedido em três estilos: o pedido **vago** (vibe coding), o **prompt** de conversa e uma **mini spec** com dois critérios de aceitação.

### Antes de entregar, confira
- [ ] A spec diz como **saber** se está certo?
||| >
> [!tip] Compare
> - O que o pedido vago **deixa de fora**?
> - Que erro a spec **impede**?
> - Qual dos três dá para **conferir**?

{{proxima}}
