import { readFileSync } from "node:fs";

const runtimePackages = ["react", "react-dom", "scheduler"];
export default {
  base: "./",
  build: { sourcemap: true },
  plugins: [{
    name: "runtime-licenses",
    generateBundle() {
      const notices = runtimePackages.map(name =>
        name + "\n\n" + readFileSync(new URL("./node_modules/" + name + "/LICENSE", import.meta.url), "utf8")
      );
      this.emitFile({type:"asset", fileName:"licenses.txt", source:notices.join("\n\n")});
    }
  }]
};
