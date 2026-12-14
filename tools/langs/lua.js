// Lua 5.3 (fengari) para o worker do vsx: io.read espera a resposta do aluno.
const { lua, lauxlib, lualib, to_luastring, to_jsstring } = require("fengari");

const PRELUDE = `
local write, source, ASK = __write, __source, {}
__write, __source = nil, nil
local yield, resume, create, status = coroutine.yield, coroutine.resume, coroutine.create, coroutine.status
function print(...)
  local t = table.pack(...)
  for i = 1, t.n do t[i] = tostring(t[i]) end
  write(table.concat(t, "\\t") .. "\\n")
end
-- io.read dentro de uma corrotina do aluno: o pedido sobe até o vsx
function coroutine.resume(co, ...)
  local r = table.pack(resume(co, ...))
  while r[1] and rawequal(r[2], ASK) do r = table.pack(resume(co, (yield(ASK)))) end
  return table.unpack(r, 1, r.n)
end
function coroutine.wrap(f)
  local co = create(f)
  return function(...)
    local r = table.pack(coroutine.resume(co, ...))
    if not r[1] then error(r[2], 0) end
    return table.unpack(r, 2, r.n)
  end
end
io = { stdout = {}, stderr = {} }
function io.write(...)
  for _, v in ipairs({...}) do write(tostring(v)) end
  return io.stdout
end
function io.stdout:write(...) io.write(...) return self end
function io.stdout:flush() end
io.stderr.write = io.stdout.write
io.flush = io.stdout.flush
function io.read(format)
  local line = yield(ASK)
  if tostring(format or "l"):gsub("*", ""):sub(1, 1) == "n" then return tonumber(line) end
  return line
end
function io.lines() return function() return io.read() end end
function io.open(name) return nil, tostring(name) .. ": abrir arquivos não funciona no Executar" end
function require(name)
  if package.loaded[name] ~= nil then return package.loaded[name] end
  local file, text = source(name)
  if not file then error("módulo '" .. name .. "' não encontrado no projeto", 2) end
  local chunk, err = load(text, "@" .. file)
  if not chunk then error(err, 0) end
  local value = chunk(name)
  if value == nil then value = true end
  package.loaded[name] = value
  return value
end
`;

globalThis.vsxLua = async ({ code, name, write, ask, source }) => {
  const L = lauxlib.luaL_newstate();
  lualib.luaL_openlibs(L);
  const text = (l, i) => to_jsstring(lauxlib.luaL_tolstring(l, i));
  const fail = (l) => {
    // direto: depois de um erro não há mais espaço na pilha para luaL_tolstring
    const bytes = lua.lua_tostring(l, -1);
    throw new Error(bytes ? to_jsstring(bytes) : "erro sem texto");
  };
  lua.lua_pushcfunction(L, (l) => (write(text(l, 1)), 0));
  lua.lua_setglobal(L, to_luastring("__write"));
  lua.lua_pushcfunction(L, (l) => {
    const found = source(text(l, 1));
    if (!found) return 0;
    lua.lua_pushstring(l, to_luastring(found[0]));
    lua.lua_pushstring(l, to_luastring(found[1]));
    return 2;
  });
  lua.lua_setglobal(L, to_luastring("__source"));
  if (lauxlib.luaL_dostring(L, to_luastring(PRELUDE))) fail(L);

  const co = lua.lua_newthread(L);
  const bytes = to_luastring(code);
  if (lauxlib.luaL_loadbuffer(co, bytes, bytes.length, to_luastring("@" + name))) fail(co);
  let args = 0;
  for (;;) {
    const status = lua.lua_resume(co, L, args);
    if (status === lua.LUA_OK) return;
    if (status !== lua.LUA_YIELD) fail(co);
    lua.lua_settop(co, 0);
    lua.lua_pushstring(co, to_luastring(await ask()));
    args = 1;
  }
};
