const childProcess = require("node:child_process");
const { EventEmitter } = require("node:events");
const { syncBuiltinESMExports } = require("node:module");
const { PassThrough } = require("node:stream");

const originalExec = childProcess.exec;

function createCompletedChildProcess() {
  const subprocess = new EventEmitter();
  subprocess.stdin = new PassThrough();
  subprocess.stdout = new PassThrough();
  subprocess.stderr = new PassThrough();
  subprocess.kill = () => false;
  subprocess.pid = 0;
  subprocess.exitCode = 0;
  subprocess.killed = false;

  queueMicrotask(() => {
    subprocess.stdout.end();
    subprocess.stderr.end();
    subprocess.emit("exit", 0, null);
    subprocess.emit("close", 0, null);
  });

  return subprocess;
}

childProcess.exec = function patchedExec(command, options, callback) {
  const normalizedCommand = typeof command === "string" ? command.trim().toLowerCase() : "";

  if (normalizedCommand === "net use") {
    const done = typeof options === "function" ? options : callback;

    if (typeof done === "function") {
      queueMicrotask(() => done(null, "", ""));
    }

    return createCompletedChildProcess();
  }

  return originalExec.apply(this, arguments);
};

syncBuiltinESMExports();
