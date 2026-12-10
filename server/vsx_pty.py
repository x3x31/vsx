"""Pseudo-terminal do vsx, sem módulos nativos do Node.

Roda o shell num PTY de verdade (como o terminal do VS Code): programas como
o `opencode`, o `nano` e o `top` funcionam. Repassa a entrada (fd 0) para o
shell e a saída do shell para a ponte (fd 1). Pelo fd 3 chegam linhas
"colunas linhas" para redimensionar.
"""
import fcntl
import os
import pty
import select
import signal
import struct
import sys
import termios

argv = sys.argv[1:] or ["bash", "-l"]
pid, master = pty.fork()
if pid == 0:
    os.execvp(argv[0], argv)


def resize(cols, rows):
    fcntl.ioctl(master, termios.TIOCSWINSZ, struct.pack("HHHH", rows, cols, 0, 0))


resize(int(os.environ.get("VSX_COLS", "80")), int(os.environ.get("VSX_ROWS", "24")))

CONTROL = 3
watched = [0, master, CONTROL]
pending = b""
while True:
    try:
        ready, _, _ = select.select(watched, [], [])
    except InterruptedError:
        continue
    if master in ready:
        try:
            data = os.read(master, 65536)
        except OSError:
            break
        if not data:
            break
        os.write(1, data)
    if 0 in ready:
        data = os.read(0, 65536)
        if not data:
            # a ponte fechou: encerra o shell
            os.kill(pid, signal.SIGHUP)
            break
        os.write(master, data)
    if CONTROL in ready:
        data = os.read(CONTROL, 1024)
        if not data:
            watched.remove(CONTROL)
            continue
        pending += data
        while b"\n" in pending:
            line, pending = pending.split(b"\n", 1)
            try:
                cols, rows = (int(value) for value in line.split())
                resize(cols, rows)
            except ValueError:
                pass

_, status = os.waitpid(pid, 0)
sys.exit(os.waitstatus_to_exitcode(status) if hasattr(os, "waitstatus_to_exitcode") else 0)
