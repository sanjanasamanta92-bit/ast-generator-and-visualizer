const sourceCode = document.getElementById("sourceCode");
const generateBtn = document.getElementById("generateBtn");
const errorMessage = document.getElementById("errorMessage");
const tokenOutput = document.getElementById("tokenOutput");
const astOutput = document.getElementById("astOutput");

// --- 1. LEXER (Text -> Tokens) ---
function lex(text) {
  const tokens = [];
  let i = 0;
  while (i < text.length) {
    if (/\s/.test(text[i])) { i++; continue; }
    
    const numberMatch = text.slice(i).match(/^\d+/);
    if (numberMatch) {
       tokens.push({ kind: "NUMBER", value: numberMatch[0] });
       i += numberMatch[0].length;
       continue;
     }
    
    const identMatch = text.slice(i).match(/^[A-Za-z_]\w*/);
    if (identMatch) {
       tokens.push({ kind: "IDENT", value: identMatch[0] });
       i += identMatch[0].length;
       continue;
     }
    
    const opMatch = text.slice(i).match(/^(==|!=|<=|>=|&&|\|\||[+\-*/=<>!%();{}])/);
    if (opMatch) {
      tokens.push({ kind: opMatch[0], value: opMatch[0] });
      i += opMatch[0].length;
      continue;
    }
    
    throw new Error(`Lexer Error: Unexpected character '${text[i]}' at position ${i}`);
  }
  tokens.push({ kind: "EOF", value: "" });
  return tokens;
}

// --- 2. PARSER (Tokens -> AST) ---
function parse(tokens) {
  let i = 0;
  const current = () => tokens[i];
  const accept = (kind) => current().kind === kind ? tokens[i++] : null;
  const expect = (kind) => {
    const token = accept(kind);
    if (!token) throw new Error(`Parser Error: Expected '${kind}', found '${current().kind}'`);
    return token;
  };

  const createNode = (kind, value = null, children = []) => ({ kind, value, children });

  function factor() {
    if (accept("(")) { const n = logical(); expect(")"); return n; }
    if (accept("-")) return createNode("UnaryOp", "-", [factor()]);
    if (accept("!")) return createNode("UnaryOp", "!", [factor()]);
    
    const num = accept("NUMBER");
    if (num) return createNode("Number", num.value);
    
    const id = accept("IDENT");
    if (id) return createNode("Identifier", id.value);
    
    throw new Error(`Parser Error: Expected a number or identifier, found '${current().kind}'`);
  }

  function term() {
    let node = factor();
    while (["*", "/", "%"].includes(current().kind)) {
      const op = current().value;
      i++;
      node = createNode("BinaryOp", op, [node, factor()]);
    }
    return node;
  }

  function expression() {
    let node = term();
    while (["+", "-"].includes(current().kind)) {
      const op = current().value;
      i++;
      node = createNode("BinaryOp", op, [node, term()]);
    }
    return node;
  }

  function comparison() {
    let node = expression();
    while (["<", ">", "<=", ">="].includes(current().kind)) {
      const op = current().value;
      i++;
      node = createNode("BinaryOp", op, [node, expression()]);
    }
    return node;
  }

  function equality() {
    let node = comparison();
    while (["==", "!="].includes(current().kind)) {
      const op = current().value;
      i++;
      node = createNode("BinaryOp", op, [node, comparison()]);
    }
    return node;
  }

  function logical() {
    let node = equality();
    while (["&&", "||"].includes(current().kind)) {
      const op = current().value;
      i++;
      node = createNode("LogicalOp", op, [node, equality()]);
    }
    return node;
  }

  function statement() {
    if (current().kind === "IDENT" && current().value === "if") {
      expect("IDENT");
      expect("(");
      const condition = logical(); 
      expect(")");
      
      expect("{");
      const body = [];
      while (current().kind !== "}") {
        if (current().kind === "EOF") throw new Error("Parser Error: Missing '}'");
        body.push(statement());
      }
      expect("}");
      
      return createNode("IfStatement", null, [condition, createNode("Block", null, body)]);
    }

    const name = expect("IDENT").value;
    expect("=");
    const value = logical(); 
    expect(";");
    return createNode("Assignment", null, [createNode("Identifier", name), value]);
  }

  const statements = [];
  while (current().kind !== "EOF") statements.push(statement());
  return createNode("Program", null, statements);
}

// --- 3. UI RENDERING ---

// Map tokens to human-readable meanings
function getTokenMeaning(kind) {
  switch (kind) {
    case "IDENT": return "Variable name";
    case "NUMBER": return "Numeric literal";
    case "=": return "Assignment operator";
    case "(": return "Left parenthesis";
    case ")": return "Right parenthesis";
    case "{": return "Left brace";
    case "}": return "Right brace";
    case "+": return "Addition operator";
    case "-": return "Subtraction operator";
    case "*": return "Multiplication operator";
    case "/": return "Division operator";
    case "%": return "Modulo operator";
    case ";": return "Statement terminator";
    case "==": case "!=": case "<": case ">": case "<=": case ">=": 
      return "Relational operator";
    case "&&": case "||": 
      return "Logical operator";
    case "!": return "Logical NOT";
    default: return "Symbol";
  }
}

// Draw tokens as a table
function drawTokens(tokens) {
  tokenOutput.innerHTML = "";
  tokenOutput.className = ""; // Remove previous flexbox classes that break the table
  
  const table = document.createElement("table");
  table.className = "token-table";
  
  const thead = document.createElement("thead");
  thead.innerHTML = `
    <tr>
      <th>Lexeme</th>
      <th>Token Type</th>
      <th>Meaning</th>
    </tr>
  `;
  table.appendChild(thead);
  
  const tbody = document.createElement("tbody");
  
  tokens.forEach(token => {
    if (token.kind === "EOF") return;
    
    const tr = document.createElement("tr");
    
    const tdLexeme = document.createElement("td");
    tdLexeme.innerHTML = `<span class="lexeme-badge">${token.value}</span>`;
    
    const tdType = document.createElement("td");
    let typeClass = "type-default";
    if (token.kind === "IDENT") typeClass = "type-ident";
    else if (token.kind === "NUMBER") typeClass = "type-number";
    else if (["=", "+", "-", "*", "/", "%", "<", ">", "==", "!=", "<=", ">=", "&&", "||", "!"].includes(token.kind)) typeClass = "type-operator-green";
    else if (["(", ")"].includes(token.kind)) typeClass = "type-punct-green";
    else if (["{", "}", ";"].includes(token.kind)) typeClass = "type-punct-purple";
    
    tdType.innerHTML = `<span class="type-badge ${typeClass}">${token.kind}</span>`;
    
    const tdMeaning = document.createElement("td");
    tdMeaning.textContent = getTokenMeaning(token.kind);
    
    tr.appendChild(tdLexeme);
    tr.appendChild(tdType);
    tr.appendChild(tdMeaning);
    tbody.appendChild(tr);
  });
  
  table.appendChild(tbody);
  tokenOutput.appendChild(table);
}

// Draw AST
function drawAST(node) {
  const container = document.createElement("div");
  container.className = "ast-node";

  const label = document.createElement("div");
  label.className = "ast-label";
  label.textContent = node.kind + (node.value ? ` : ${node.value}` : "");
  container.appendChild(label);

  if (node.children && node.children.length > 0) {
    const childrenContainer = document.createElement("div");
    childrenContainer.className = "ast-children";
    node.children.forEach(child => childrenContainer.appendChild(drawAST(child)));
    container.appendChild(childrenContainer);
  }
  
  return container;
}

generateBtn.addEventListener("click", () => {
  errorMessage.classList.add("hidden");
  tokenOutput.innerHTML = "";
  astOutput.innerHTML = "";

  try {
    const tokens = lex(sourceCode.value);
    drawTokens(tokens);
    const ast = parse(tokens);
    astOutput.appendChild(drawAST(ast));
  } catch (err) {
    errorMessage.textContent = err.message;
    errorMessage.classList.remove("hidden");
  }
});

generateBtn.click();