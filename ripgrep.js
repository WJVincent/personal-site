/*
Code taken from ripgrep-js https://github.com/alexlafroscia/ripgrep-js

Modified to fix bugs
*/

const { execFile } = require("child_process");

function formatResults(stdout) {
  stdout = stdout.trim();

  if (!stdout) {
    return [];
  }

  return stdout
    .split("\n")
    .map((line) => JSON.parse(line))
    .filter((jsonLine) => jsonLine.type === "match")
    .map((jsonLine) => jsonLine.data);
}

// Finds the lines under cwd that hold searchTerm as plain text. searchTerm is
// what a visitor typed, so rg is started without a shell and gets it as one argument.
function ripGrep(cwd, searchTerm) {
  return new Promise((resolve) => {
    // An argument can't hold a NUL character, and no post does.
    const term = String(searchTerm).replaceAll("\0", "");
    execFile("rg", ["--json", "-F", "-e", term, "--", cwd], (error, stdout) => {
      // rg exits with 1 when nothing matches.
      if (error && error.code !== 1) {
        console.error("search failed:", error.code);
        resolve([]);
      } else {
        resolve(formatResults(stdout));
      }
    });
  });
}

module.exports = {
  ripGrep,
};
