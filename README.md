<div align="center">

  <!-- Animated Header Banner -->
  <img src="https://capsule-render.vercel.app/api?type=waving&color=0:0f172a,50:1e293b,100:3b82f6&height=200&section=header&text=AST%20Generator%20%26%20Visualizer&fontSize=42&fontColor=ffffff&animation=fadeIn&fontAlignY=38&desc=Compiler%20Pipeline%20Visualizer%3A%20Lexing%20%26%20Recursive-Descent%20AST%20Parsing&descAlignY=60&descSize=16" alt="AST Generator & Visualizer Banner" width="100%"/>

  <!-- Tech & Profile Badges -->
  <p>
    <a href="https://github.com/sanjanasamanta92-bit">
      <img src="https://img.shields.io/badge/GitHub-sanjanasamanta92--bit-181717?style=for-the-badge&logo=github&logoColor=white" alt="GitHub Profile" />
    </a>
    <a href="https://www.python.org/">
      <img src="https://img.shields.io/badge/Python-3.13+-3776AB?style=for-the-badge&logo=python&logoColor=white" alt="Python 3.13+" />
    </a>
    <a href="https://developer.mozilla.org/en-US/docs/Web/JavaScript">
      <img src="https://img.shields.io/badge/JavaScript-ES6+-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black" alt="JavaScript" />
    </a>
    <a href="https://developer.mozilla.org/en-US/docs/Web/HTML">
      <img src="https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white" alt="HTML5" />
    </a>
    <a href="https://developer.mozilla.org/en-US/docs/Web/CSS">
      <img src="https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white" alt="CSS3" />
    </a>
  </p>

  <p>
    <a href="#-quick-start">Quick Start</a> •
    <a href="#-supported-language-grammar">Grammar</a> •
    <a href="#-features">Features</a> •
    <a href="#-project-structure">Project Structure</a> •
    <a href="#-interactive-walkthrough">How It Works</a>
  </p>

</div>

---

## 🌟 Overview

**AST Generator & Visualizer** is a compiler-design tool that demonstrates how raw source code is transformed into structured syntax trees through a two-stage frontend pipeline: **Lexical Analysis (Tokenization)** and **Recursive-Descent Parsing**.

It ships with both a **Python CLI Engine** (`ast_generator.py`) that outputs structured JSON and ASCII trees, and a **Browser-Based Compiler Pipeline Visualizer** (`web/`) that renders color-coded token tables alongside a visual hierarchical AST diagram.

---

## ✨ Features

* **🔤 Two-Stage Compiler Pipeline UI:**
  * **Step 1 — Lexer (Tokens):** Breaks source code into a clean table displaying each **Lexeme**, color-coded **Token Type** badge (`IDENT`, `NUMBER`, operators, delimiters), and human-readable **Meaning**.
  * **Step 2 — Parser (AST):** Organizes tokens according to operator precedence into a visual parent-child node hierarchy (`Program`, `IfStatement`, `Block`, `Assignment`, `LogicalOp`, `BinaryOp`, `UnaryOp`).
* **🔀 Rich Expression & Control-Flow Support:** Supports `if (...) { ... }` blocks, variable assignments, arithmetic (`+`, `-`, `*`, `/`, `%`), relational comparisons (`<`, `>`, `<=`, `>=`), equality (`==`, `!=`), logical operators (`&&`, `||`), and unary operators (`-`, `!`).
* **🐍 Dual Execution Modes:** Run headlessly in the terminal with Python 3 to get JSON/ASCII output or launch the zero-dependency web interface for real-time visual exploration.
* **🚨 Descriptive Syntax Diagnostics:** Reports exact character positions and expected token types on lexer or parser errors.

---

## 📐 Supported Language Grammar

The recursive-descent parser enforces standard operator precedence from lowest (`logical`) to highest (`factor`):

```text
program    → statement*
statement  → "if" "(" logical ")" "{" statement* "}"
           | IDENT "=" logical ";"
logical    → equality ( ("&&" | "||") equality )*
equality   → comparison ( ("==" | "!=") comparison )*
comparison → expression ( ("<" | ">" | "<=" | ">=") expression )*
expression → term ( ("+" | "-") term )*
term       → factor ( ("*" | "/" | "%") factor )*
factor     → "(" logical ")"
           | "-" factor
           | "!" factor
           | NUMBER
           | IDENT
```

---

## 📂 Project Structure

```text
02_ast_generator_visualizer/
├── 📄 ast_generator.py      # Python CLI Lexer, Recursive-Descent Parser & JSON/ASCII AST exporter
├── 📄 README.md             # Project documentation
└── 📁 web/                  # Interactive Compiler Pipeline Visualizer
    ├── 🌐 index.html        # Split-panel UI for Source Input, Token Table & AST Tree
    ├── 🎨 style.css         # Responsive grid layout, token badges & CSS tree connectors
    └── ⚙️ app.js            # Browser Lexer, Parser, Token Table & AST DOM renderer
```

---

## 🚀 Quick Start

### 1. Clone the Repository
```bash
git clone [https://github.com/sanjanasamanta92-bit/02_ast_generator_visualizer.git](https://github.com/sanjanasamanta92-bit/02_ast_generator_visualizer.git)
cd 02_ast_generator_visualizer
```

### 2. Run the Python CLI Parser
Pass any valid statement string as a command-line argument (or run without arguments to test the built-in default expression):

```bash
python ast_generator.py "if (x <= 5 && y != 10) { result = a % b; }"
```

The CLI prints a JSON payload containing `"ok": true`, the nested `"ast"` dictionary, and an indented `"pretty"` ASCII tree.

### 3. Launch the Browser Visualizer
Start a local HTTP server inside the `web/` directory:

```bash
python -m http.server 8002 --directory web
```

Open **`http://localhost:8002`** in your browser, enter your code in the input box, and click **Compile & Visualize**.

---

## 🧠 Interactive Walkthrough

<details>
<summary><b>Click to expand: Example Input & Generated AST Hierarchy</b></summary>
<br>

**Input Code:**
```c
if (1) {
  x = 2 + 3 * 4;
}
```

**Generated Abstract Syntax Tree:**
```text
Program
└── IfStatement
    ├── Number : 1
    └── Block
        └── Assignment
            ├── Identifier : x
            └── BinaryOp : +
                ├── Number : 2
                └── BinaryOp : *
                    ├── Number : 3
                    └── Number : 4
```

</details>

<details>
<summary><b>Click to expand: Recommended <code>.gitignore</code> Before Pushing</b></summary>
<br>

Keep Python bytecode and editor temporary files out of your GitHub repository by adding a `.gitignore` file in the root folder:

```gitignore
# Python bytecode & cache
__pycache__/
*.py[cod]
*$py.class

# VS Code Code Runner temp files
tempCodeRunnerFile.py

# OS files
.DS_Store
Thumbs.db
```

</details>

---

## 🤝 Contributing

1. **Fork** the repository
2. **Create** your feature branch (`git checkout -b feature/AddWhileLoop`)
3. **Commit** your changes (`git commit -m 'Add while loop support to grammar'`)
4. **Push** to the branch (`git push origin feature/AddWhileLoop`)
5. **Open** a Pull Request

---

<div align="center">
  <sub>Developed by <a href="https://github.com/sanjanasamanta92-bit">Sanjana Samanta</a> • Built for Compiler Design & Language Processing</sub>
</div>
