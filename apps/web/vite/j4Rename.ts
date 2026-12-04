import type { Plugin } from "vite-plus";

// Jason's fork: the UI says J4 Code instead of T3 Code. Mentions of the official phone app keep
// their name, since that app really is T3 Code. Builds only, so tests still see upstream copy.
const T3_CODE = /T3 Code(?! on your phone| app for iPhone)/g;

export function j4RenamePlugin(): Plugin {
  return {
    name: "jason:j4-rename",
    apply: "build",
    transform(code, id) {
      if (id.includes("/node_modules/") || !/\.([cm]?[jt]sx?|json)$/.test(id.split("?")[0] ?? ""))
        return;
      if (!code.includes("T3 Code")) return;
      return { code: code.replace(T3_CODE, "J4 Code"), map: null };
    },
    transformIndexHtml: {
      order: "post",
      handler: (html) =>
        html.replace(/<title>[^<]*<\/title>/, "<title>J4 Code</title>").replace(T3_CODE, "J4 Code"),
    },
  };
}
