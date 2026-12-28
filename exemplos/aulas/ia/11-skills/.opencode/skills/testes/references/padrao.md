# Padrão dos testes

Nome do teste: a regra, em português.
Um `assert` por teste.

```ts
import { test } from "node:test";
import assert from "node:assert";
import { media }
  from "../src/notas.ts";

test("média de 8 e 6 é 7", () => {
  assert.equal(media([8, 6]), 7);
});

test("lista vazia dá erro", () => {
  assert.throws(() => media([]));
});
```
