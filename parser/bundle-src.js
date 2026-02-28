// parser/bundle-src.js
import { parse } from "@babel/parser";
import traverse from "@babel/traverse";

// Export them to the global scope for the service worker / side panel usage
globalThis.BabelParser = { parse };
globalThis.BabelTraverse = traverse;
