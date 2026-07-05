import { spawn } from "node:child_process";

const processes = [
  spawn("npm --prefix backend run dev", {
    shell: true,
    stdio: "inherit",
    windowsHide: true,
  }),
  spawn("npm --prefix frontend run dev", {
    shell: true,
    stdio: "inherit",
    windowsHide: true,
  }),
];

let stopping = false;

const stop = (exitCode = 0) => {
  if (stopping) return;
  stopping = true;
  processes.forEach((child) => {
    if (!child.killed) child.kill();
  });
  process.exit(exitCode);
};

processes.forEach((child) => {
  child.on("error", (error) => {
    console.error(`Unable to start a development process: ${error.message}`);
    stop(1);
  });
  child.on("exit", (code, signal) => {
    if (!stopping && code !== null && code !== 0) {
      console.error(`A development process exited with code ${code}.`);
      stop(code);
    } else if (!stopping && signal) {
      stop(0);
    }
  });
});

process.on("SIGINT", () => stop(0));
process.on("SIGTERM", () => stop(0));
