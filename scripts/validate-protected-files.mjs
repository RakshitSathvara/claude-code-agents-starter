#!/usr/bin/env node

let input = "";
for await (const chunk of process.stdin) {
  input += chunk;
}

try {
  const event = JSON.parse(input);
  const filePath = String(event.tool_input?.file_path ?? "").replaceAll("\\", "/");
  const protectedPath = /(^|\/)\.env$/.test(filePath) || /(^|\/)src\/generated\//.test(filePath);

  if (protectedPath) {
    console.error(`Protected file policy: edits are not allowed for ${filePath}`);
    process.exitCode = 2;
  }
} catch (error) {
  console.error(`Protected file hook could not parse its input: ${error.message}`);
  process.exitCode = 2;
}

