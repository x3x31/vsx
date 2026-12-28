# Spec · Frequência do aluno

## Objetivo
A professora vê a frequência de cada
aluno e sabe quem está em risco.

## Requisitos
- R1. Frequência = presenças ÷ aulas,
  em porcentagem, com uma casa.
- R2. Abaixo de 75%: "em risco";
  senão, "regular".
- R3. Zero aulas, ou mais presenças
  que aulas: erro.

## Critérios de aceitação
- C1. 15 de 20 aulas → 75.0% regular
- C2. 14 de 20 aulas → 70.0% em risco
- C3. 0 de 0 aulas → erro
- C4. 21 de 20 aulas → erro

## Fora do escopo
- Justificar faltas
- Guardar no banco (outra spec)
