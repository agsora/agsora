"""Exercise the actual provisioning input function on a Linux pseudoterminal."""
import ast
import getpass
import os
from pathlib import Path
import pty
import re
import select
import sys
import time
import warnings

script = Path(__file__).with_name('root-publish-dashboard.sh').read_text()
embedded = script.split("python3 - <<'PY'\n", 1)[1].split('\nPY\n', 1)[0]
tree = ast.parse(embedded)
function = next(n for n in tree.body if isinstance(n, ast.FunctionDef) and n.name == 'read_dashboard_login')
namespace = {'getpass': getpass, 're': re, 'warnings': warnings}
exec(compile(ast.Module(body=[function], type_ignores=[]), '<dashboard-input>', 'exec'), namespace)

# Synthetic test input only. No real credentials are read or written.
dummy_password = 'Synthetic_Only_123!'
pid, fd = pty.fork()
if pid == 0:
    try:
        username, password = namespace['read_dashboard_login']()
        if username != 'testowner' or password != dummy_password:
            os._exit(2)
        print('INPUT_ACCEPTED', flush=True)
        os._exit(0)
    except BaseException:
        os._exit(3)

output = bytearray()
prompts = [
    (b'USERNAME DASHBOARD (Enter = owner): ', b'testowner\n'),
    (b'PASSWORD DASHBOARD (hidden): ', dummy_password.encode() + b'\n'),
    (b'REPEAT PASSWORD (hidden): ', dummy_password.encode() + b'\n'),
]
index = 0
deadline = time.monotonic() + 15
while time.monotonic() < deadline:
    readable, _, _ = select.select([fd], [], [], 0.5)
    if readable:
        try:
            data = os.read(fd, 4096)
        except OSError:
            break
        if not data:
            break
        output.extend(data)
        if index < len(prompts) and prompts[index][0] in output:
            os.write(fd, prompts[index][1])
            index += 1
    if b'INPUT_ACCEPTED' in output:
        break
if b'INPUT_ACCEPTED' not in output:
    os.kill(pid, 9)
    os.waitpid(pid, 0)
    sys.exit('FAIL: controlling-terminal input did not complete')
_, status = os.waitpid(pid, 0)
os.close(fd)
if os.waitstatus_to_exitcode(status) != 0:
    sys.exit('FAIL: terminal input child exited unsuccessfully')
if dummy_password.encode() in output:
    sys.exit('FAIL: synthetic password was echoed')
print('DASHBOARD_TTY_INPUT_OK')
print('DASHBOARD_PASSWORD_ECHO_DISABLED_OK')
