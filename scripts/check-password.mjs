// Autoteste da senha: node scripts/check-password.mjs
import assert from "node:assert/strict";
import { weakPassword } from "../src/utils/password.js";
assert.ok(weakPassword("1234567"), "curta barra");
assert.ok(weakPassword("senha123"), "comum barra");
assert.ok(weakPassword("aaaaaaaa"), "repetida barra");
assert.ok(weakPassword("12345678"), "sequência barra");
assert.ok(weakPassword("joao1234", "joao@x.com"), "contém e-mail barra");
assert.equal(weakPassword("Chuva#Azul92", "maria@x.com"), "", "senha boa passa");
assert.equal(weakPassword("Rroxo-Verde8"), "", "senha boa sem e-mail passa");
console.log("password: ok");
