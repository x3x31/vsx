// Lua 5.3 (fengari) para o worker do vsx: io.read espera a resposta do aluno.
const { lua, lauxlib, lualib, to_luastring, to_jsstring } = require("fengari");

const PRELUDE = `
local write, source, ASK = __write, __source, {}
local get, put, drop = __get, __put, __drop
__write, __source, __get, __put, __drop = nil, nil, nil, nil, nil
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
-- os arquivos do projeto: o que muda volta para o vsx quando o programa para
local File = {}
File.__index = File
File.__name = "FILE*"
local function one(self, format)
  local data = self.data
  if type(format) == "number" then
    if self.pos >= #data and format > 0 then return nil end
    local part = data:sub(self.pos + 1, self.pos + format)
    self.pos = self.pos + #part
    return part
  end
  format = tostring(format):gsub("*", ""):sub(1, 1)
  if format == "a" then
    local part = data:sub(self.pos + 1)
    self.pos = #data
    return part
  end
  if format == "n" then
    local from, to = data:find("^%s*[-+]?[%d.]+", self.pos + 1)
    if not from then return nil end
    self.pos = to
    return tonumber(data:sub(from, to))
  end
  if self.pos >= #data then return nil end
  local stop = data:find("\\n", self.pos + 1, true)
  local line = data:sub(self.pos + 1, (stop or #data + 1) - 1)
  self.pos = stop or #data
  return format == "L" and stop and line .. "\\n" or line
end
function File:read(...)
  local formats = table.pack(...)
  if formats.n == 0 then return one(self, "l") end
  local r = {}
  for i = 1, formats.n do r[i] = one(self, formats[i]) end
  return table.unpack(r, 1, formats.n)
end
function File:lines(format) return function() return one(self, format or "l") end end
function File:write(...)
  if self.mode == "r" then return nil, "o arquivo foi aberto só para leitura" end
  for _, v in ipairs({...}) do
    v = tostring(v)
    local at = self.mode == "a" and #self.data or self.pos
    self.data = self.data:sub(1, at) .. v .. self.data:sub(at + #v + 1)
    self.pos = at + #v
  end
  put(self.name, self.data)
  return self
end
function File:seek(from, offset)
  self.pos = ({ set = 0, cur = self.pos, ["end"] = #self.data })[from or "cur"] + (offset or 0)
  return self.pos
end
function File:flush() return self end
function File:close() return true end
function io.open(name, mode)
  name = tostring(name)
  mode = (mode or "r"):gsub("b", "")
  local data = get(name)
  if mode:sub(1, 1) == "r" and not data then return nil, name .. ": o arquivo não existe no projeto", 2 end
  if mode:sub(1, 1) == "w" then
    data = ""
    put(name, data)
  end
  return setmetatable({ name = name, mode = mode:gsub("([rw])%+", "+"):gsub("a%+", "a"), data = data or "", pos = 0 }, File)
end
function io.lines(name, format)
  if not name then return function() return io.read() end end
  local file, message = io.open(name)
  if not file then error(message, 2) end
  return file:lines(format)
end
function io.close() return true end
function io.type(value) return getmetatable(value) == File and "file" or nil end
function os.remove(name)
  if not get(name) then return nil, name .. ": o arquivo não existe no projeto", 2 end
  drop(name)
  return true
end
function os.rename(old, new)
  local data = get(old)
  if not data then return nil, old .. ": o arquivo não existe no projeto", 2 end
  put(new, data)
  drop(old)
  return true
end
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

globalThis.vsxLua = async ({ code, name, write, ask, source, disk }) => {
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
  const define = (id, f) => {
    lua.lua_pushcfunction(L, f);
    lua.lua_setglobal(L, to_luastring(id));
  };
  define("__get", (l) => {
    const data = disk.read(text(l, 1));
    if (!data) return 0;
    lua.lua_pushstring(l, data);
    return 1;
  });
  define("__put", (l) => (disk.write(text(l, 1), lua.lua_tostring(l, 2).slice()), 0));
  define("__drop", (l) => (disk.remove(text(l, 1)), 0));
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
