import { execFile } from "node:child_process";
import { watch as fsWatch } from "node:fs";
import fs from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";
import { WORKSPACE_DIR } from "./config.js";

const exec = promisify(execFile);

/** De onde os repositórios são clonados (os testes usam repositórios locais). */
const GIT_BASE = (process.env.VSX_GIT_BASE || "https://github.com").replace(/\/+$/, "");

const GIT_ENV = {
  ...process.env,
  GIT_TERMINAL_PROMPT: "0",
  GIT_ASKPASS: "echo",
  LC_ALL: "C",
};

function authHeader(token) {
  if (!token) return null;
  const basic = Buffer.from(`x-access-token:${token}`).toString("base64");
  return `Authorization: Basic ${basic}`;
}

async function git(args, { cwd, token, allowFail = false } = {}) {
  const full = ["-c", "core.quotepath=false"];
  const header = authHeader(token);
  if (header) full.push("-c", `http.extraHeader=${header}`);
  full.push(...args);
  try {
    const { stdout, stderr } = await exec("git", full, { cwd, env: GIT_ENV, maxBuffer: 32 * 1024 * 1024 });
    return { stdout, stderr, code: 0 };
  } catch (err) {
    if (allowFail) {
      return { stdout: err.stdout || "", stderr: err.stderr || err.message, code: err.code ?? 1 };
    }
    const message = (err.stderr || err.message || "erro no git").trim();
    throw new Error(message);
  }
}

export class WorkspaceError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.name = "WorkspaceError";
    this.status = status;
  }
}

/** Caminho do espelho local de um repositorio. */
export function workspacePath(fullName) {
  const [owner, repo] = String(fullName).split("/");
  if (!owner || !repo) throw new WorkspaceError("Repositorio invalido");
  return path.join(WORKSPACE_DIR, owner, repo);
}

/** Resolve um caminho relativo garantindo que ele fique dentro do workspace. */
export function safeJoin(root, relative = "") {
  const resolvedRoot = path.resolve(root);
  const target = path.resolve(resolvedRoot, relative || ".");
  if (target !== resolvedRoot && !target.startsWith(resolvedRoot + path.sep)) {
    throw new WorkspaceError("Caminho fora do repositorio", 403);
  }
  return target;
}

/** Avisa a cada arquivo alterado no espelho (fora do .git). */
export function watch(root, onChange) {
  return fsWatch(root, { recursive: true }, (_event, filename) => {
    if (!filename) return;
    const rel = filename.toString().split(path.sep).join("/");
    if (rel === ".git" || rel.startsWith(".git/")) return;
    onChange(rel);
  });
}

export async function isWorkspace(root) {
  try {
    await fs.access(path.join(root, ".git"));
    return true;
  } catch {
    return false;
  }
}

export async function openWorkspace({ fullName, branch, token }) {
  const root = workspacePath(fullName);
  const exists = await isWorkspace(root);

  if (!exists) {
    await fs.mkdir(path.dirname(root), { recursive: true });
    const url = `${GIT_BASE}/${fullName}.git`;
    const args = ["clone", "--depth", "50", "--no-tags"];
    if (branch) args.push("--branch", branch);
    args.push(url, root);
    const result = await git(args, { cwd: path.dirname(root), token, allowFail: true });
    if (result.code !== 0) {
      await fs.rm(root, { recursive: true, force: true });
      // repositório vazio: ainda não há branch para clonar
      if (await cloneEmpty({ url, root, branch, token })) {
        return { path: root, cloned: true, updated: true, empty: true };
      }
      throw new WorkspaceError(`Não foi possível copiar ${fullName} do GitHub: ${result.stderr.trim()}`);
    }
    // o clone de uma branch especifica restringe o refspec: libera todas
    await git(["config", "remote.origin.fetch", "+refs/heads/*:refs/remotes/origin/*"], { cwd: root });
    return { path: root, cloned: true, updated: true };
  }

  const current = await currentBranch(root);
  const target = branch || current;

  // ainda sem nenhum commit (repositório vazio): não há o que trocar nem baixar
  if (!(await hasCommits(root))) {
    const remote = await git(["ls-remote", "--heads", "origin"], { cwd: root, token, allowFail: true });
    if (!remote.stdout.trim()) {
      if (target && target !== current) await git(["symbolic-ref", "HEAD", `refs/heads/${target}`], { cwd: root });
      return { path: root, cloned: false, updated: true, empty: true };
    }
  }

  if (target !== current) {
    const checkout = await checkoutBranch(root, target, token);
    if (checkout.code !== 0) {
      throw new WorkspaceError(`Branch ${target} nao encontrado: ${checkout.stderr.trim()}`);
    }
  }

  const pull = await git(["pull", "--ff-only", "origin", target], { cwd: root, token, allowFail: true });
  return {
    path: root,
    cloned: false,
    updated: pull.code === 0,
    pullMessage: pull.code === 0 ? null : pull.stderr.trim(),
  };
}

/**
 * Clona um repositório sem nenhum commit. O `git clone --branch` falha nele
 * (o branch ainda não existe); o clone simples funciona, e o HEAD aponta para o
 * branch padrão, que nasce no primeiro commit enviado.
 */
async function cloneEmpty({ url, root, branch, token }) {
  const heads = await git(["ls-remote", "--heads", url], { cwd: path.dirname(root), token, allowFail: true });
  if (heads.code !== 0 || heads.stdout.trim()) return false;
  const clone = await git(["clone", url, root], { cwd: path.dirname(root), token, allowFail: true });
  if (clone.code !== 0) {
    await fs.rm(root, { recursive: true, force: true });
    return false;
  }
  await git(["config", "remote.origin.fetch", "+refs/heads/*:refs/remotes/origin/*"], { cwd: root });
  if (branch) await git(["symbolic-ref", "HEAD", `refs/heads/${branch}`], { cwd: root });
  return true;
}

/** O repositório local já tem algum commit? */
async function hasCommits(root) {
  const head = await git(["rev-parse", "--verify", "--quiet", "HEAD"], { cwd: root, allowFail: true });
  return head.code === 0;
}

/** Troca de branch localmente, buscando antes as referencias remotas. */
async function checkoutBranch(root, target, token) {
  await git(["fetch", "--depth", "50", "--prune", "origin", "+refs/heads/*:refs/remotes/origin/*"], {
    cwd: root,
    token,
    allowFail: true,
  });

  const local = await git(["rev-parse", "--verify", "--quiet", `refs/heads/${target}`], {
    cwd: root,
    allowFail: true,
  });
  if (local.code === 0) {
    return git(["checkout", target], { cwd: root, allowFail: true });
  }
  return git(["checkout", "-b", target, `origin/${target}`], { cwd: root, allowFail: true });
}

/** Lista todos os arquivos versionados e nao ignorados (respeita .gitignore). */
export async function listFiles(root) {
  const result = await git(["ls-files", "--cached", "--others", "--exclude-standard", "-z"], { cwd: root });
  const files = result.stdout.split("\0").filter(Boolean);
  const tracked = new Set(
    (await git(["ls-files", "--cached", "-z"], { cwd: root })).stdout.split("\0").filter(Boolean),
  );
  return files.map((file) => ({ path: file, tracked: tracked.has(file) }));
}

/** `encoding: "base64"` devolve os bytes como estão (banco de dados). */
export async function readFile(root, relative, encoding) {
  const target = safeJoin(root, relative);
  const stat = await fs.stat(target).catch(() => null);
  if (!stat || !stat.isFile()) throw new WorkspaceError("Arquivo nao encontrado", 404);

  const raw = encoding === "base64";
  if (stat.size > (raw ? 50 : 5) * 1024 * 1024) {
    throw new WorkspaceError("Arquivo muito grande para o editor", 413);
  }

  const buffer = await fs.readFile(target);
  if (raw) return { encoding, content: buffer.toString("base64"), size: stat.size, mtime: stat.mtimeMs, path: relative };
  const isBinary = buffer.subarray(0, 8000).includes(0);
  if (isBinary) {
    return { binary: true, content: "", size: stat.size, mtime: stat.mtimeMs, path: relative };
  }
  return {
    binary: false,
    content: buffer.toString("utf8"),
    size: stat.size,
    mtime: stat.mtimeMs,
    path: relative,
  };
}

export async function writeFile(root, relative, content, encoding) {
  const target = safeJoin(root, relative);
  if (!target.endsWith(".git") && target.includes(`${path.sep}.git${path.sep}`)) {
    throw new WorkspaceError("Nao e possivel escrever dentro de .git", 403);
  }
  await fs.mkdir(path.dirname(target), { recursive: true });
  await fs.writeFile(target, content ?? "", encoding === "base64" ? "base64" : "utf8");
  const stat = await fs.stat(target);
  return { path: relative, size: stat.size, mtime: stat.mtimeMs };
}

export async function removeFile(root, relative) {
  const target = safeJoin(root, relative);
  await fs.rm(target, { force: true, recursive: false });
  return { path: relative };
}

/** Troca o nome de um arquivo ou de uma pasta inteira. */
export async function renamePath(root, from, to) {
  const source = safeJoin(root, from);
  const target = safeJoin(root, to);
  const blocked = (file) => ["", ".git"].includes(path.relative(path.resolve(root), file).split(path.sep)[0]);
  if (blocked(source) || blocked(target)) throw new WorkspaceError("Nao e possivel renomear este caminho", 403);
  if (!(await fs.stat(source).catch(() => null))) throw new WorkspaceError("Arquivo nao encontrado", 404);
  if (await fs.stat(target).catch(() => null)) throw new WorkspaceError("Ja existe um arquivo com esse nome", 409);
  await fs.mkdir(path.dirname(target), { recursive: true });
  await fs.rename(source, target);
  return { path: to };
}

export async function createFile(root, relative, content = "") {
  const target = safeJoin(root, relative);
  const exists = await fs.stat(target).catch(() => null);
  if (exists) throw new WorkspaceError("O arquivo ja existe", 409);
  await fs.mkdir(path.dirname(target), { recursive: true });
  await fs.writeFile(target, content, "utf8");
  return { path: relative };
}

export async function gitStatus(root) {
  const result = await git(["status", "--porcelain=v1", "--untracked-files=all"], { cwd: root, allowFail: true });
  const entries = result.stdout
    .split("\n")
    .filter(Boolean)
    .map((line) => {
      const index = line[0];
      const worktree = line[1];
      const file = line.slice(3).trim().replace(/^"(.*)"$/, "$1"); // nomes com espaço vêm entre aspas
      let status = "modified";
      if (index === "?" && worktree === "?") status = "untracked";
      else if (index === "A" || worktree === "A") status = "added";
      else if (index === "D" || worktree === "D") status = "deleted";
      else if (index === "R" || worktree === "R") status = "renamed";
      return { path: file, status, staged: index !== " " && index !== "?" };
    });
  return entries;
}

export async function currentBranch(root) {
  // symbolic-ref funciona também antes do primeiro commit (rev-parse devolveria "HEAD")
  const symbolic = await git(["symbolic-ref", "--short", "-q", "HEAD"], { cwd: root, allowFail: true });
  if (symbolic.code === 0 && symbolic.stdout.trim()) return symbolic.stdout.trim();
  const result = await git(["rev-parse", "--abbrev-ref", "HEAD"], { cwd: root, allowFail: true });
  return result.stdout.trim() || null;
}

export async function localBranches(root) {
  const result = await git(["branch", "--format=%(refname:short)"], { cwd: root, allowFail: true });
  return result.stdout.split("\n").map((b) => b.trim()).filter(Boolean);
}

export async function diffFile(root, relative) {
  const result = await git(["diff", "--", relative], { cwd: root, allowFail: true });
  const staged = await git(["diff", "--cached", "--", relative], { cwd: root, allowFail: true });
  return { unstaged: result.stdout, staged: staged.stdout };
}

export async function commitAndPush(root, { message, branch, token, login }) {
  const status = await gitStatus(root);
  if (!status.length) throw new WorkspaceError("Nao ha alteracoes para commitar");

  const add = await git(["add", "-A"], { cwd: root, allowFail: true });
  if (add.code !== 0) throw new WorkspaceError(add.stderr.trim() || "Falha ao preparar alteracoes");

  // sem nome/e-mail no git (comum no computador do aluno), o autor é a conta do GitHub
  const identity = [];
  const configured = await git(["config", "user.email"], { cwd: root, allowFail: true });
  if (!configured.stdout.trim() && login) {
    identity.push("-c", `user.name=${login}`, "-c", `user.email=${login}@users.noreply.github.com`);
  }
  const commit = await git([...identity, "commit", "-m", message || "Atualizações via vsx"], {
    cwd: root,
    allowFail: true,
  });
  if (commit.code !== 0) throw new WorkspaceError(commit.stderr.trim() || "Falha ao criar commit");

  const target = branch || (await currentBranch(root));
  const push = await git(["push", "-u", "origin", target], { cwd: root, token, allowFail: true });
  if (push.code !== 0) {
    throw new WorkspaceError(`Commit criado localmente, mas o push falhou: ${push.stderr.trim()}`);
  }

  const head = (await git(["rev-parse", "--short", "HEAD"], { cwd: root })).stdout.trim();
  return { sha: head, branch: target, pushed: true };
}

export async function discardChanges(root, relative) {
  if (relative) {
    const result = await git(["checkout", "--", relative], { cwd: root, allowFail: true });
    if (result.code !== 0) {
      await fs.rm(safeJoin(root, relative), { force: true });
    }
  } else {
    await git(["reset", "--hard"], { cwd: root, allowFail: true });
    await git(["clean", "-fd"], { cwd: root, allowFail: true });
  }
  return { ok: true };
}
