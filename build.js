// build.js
const esbuild = require("esbuild");

esbuild
  .build({
    entryPoints: ["parser/bundle-src.js"],
    bundle: true,
    outfile: "extension/parser/babel-bundled.js",
    minify: true,
    platform: "browser",
    format: "iife", // Self-executing function for the browser
    target: ["es2022"],
  })
  .then(() => {
    console.log("Build finished: extension/parser/babel-bundled.js created.");
  })
  .catch((err) => {
    console.error("Build failed:", err);
    process.exit(1);
  });
