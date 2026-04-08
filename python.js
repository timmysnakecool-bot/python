class PythonInterpreter {
  constructor() {
    this.pyodide = null;
    this.loading = false;
  }

  async loadPython() {
    if (this.pyodide || this.loading) return;
    this.loading = true;

    await Scratch.canFetch("https://cdn.jsdelivr.net/pyodide/v0.23.4/full/pyodide.js");

    const script = document.createElement("script");
    script.src = "https://cdn.jsdelivr.net/pyodide/v0.23.4/full/pyodide.js";
    document.head.appendChild(script);

    await new Promise(resolve => script.onload = resolve);

    this.pyodide = await loadPyodide();
  }

  getInfo() {
    return {
      id: "python",
      name: "Python",
      blocks: [
        {
          opcode: "runPython",
          blockType: Scratch.BlockType.COMMAND,
          text: "run python [CODE]",
          arguments: {
            CODE: {
              type: Scratch.ArgumentType.STRING,
              defaultValue: "print('hello')"
            }
          }
        },
        {
          opcode: "evalPython",
          blockType: Scratch.BlockType.REPORTER,
          text: "python eval [CODE]",
          arguments: {
            CODE: {
              type: Scratch.ArgumentType.STRING,
              defaultValue: "2+2"
            }
          }
        }
      ]
    };
  }

  async runPython(args) {
    await this.loadPython();
    try {
      await this.pyodide.runPythonAsync(args.CODE);
    } catch (e) {
      console.error(e);
    }
  }

  async evalPython(args) {
    await this.loadPython();
    try {
      let result = await this.pyodide.runPythonAsync(args.CODE);
      return result?.toString() ?? "";
    } catch (e) {
      return "error";
    }
  }
}

Scratch.extensions.register(new PythonInterpreter());