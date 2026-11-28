#!/usr/bin/env python3
"""AST generator for a simple statement language."""

from __future__ import annotations
from dataclasses import dataclass, field
import json
import re
import sys
from typing import Any

# UPDATED: The regex now looks for 2-character operators before 1-character ones
TOKEN_RE = re.compile(r"\s*(?:(\d+)|([A-Za-z_]\w*)|(==|!=|<=|>=|&&|\|\||[+\-*/=<>!%();{}]))")

@dataclass
class Token:
    kind: str
    value: str
    position: int

@dataclass
class AST:
    kind: str
    value: str | None = None
    children: list["AST"] = field(default_factory=list)

    def as_dict(self) -> dict[str, Any]:
        result: dict[str, Any] = {"kind": self.kind}
        if self.value is not None:
            result["value"] = self.value
        if self.children:
            result["children"] = [child.as_dict() for child in self.children]
        return result

    def pretty(self, prefix: str = "", last: bool = True) -> str:
        label = self.kind + (f": {self.value}" if self.value is not None else "")
        lines = [prefix + ("  " if last else "  ") + label]
        child_prefix = prefix + ("    " if last else "    ")
        for index, child in enumerate(self.children):
            lines.append(child.pretty(child_prefix, index == len(self.children) - 1))
        return "\n".join(lines)

class Parser:
    def __init__(self, source: str):
        self.source = source
        self.tokens = self.lex(source)
        self.index = 0

    @staticmethod
    def lex(source: str) -> list[Token]:
        tokens: list[Token] = []
        pos = 0
        while pos < len(source):
            match = TOKEN_RE.match(source, pos)
            if not match:
                raise SyntaxError(f"Cannot tokenize at position {pos}")
            
            number, identifier, symbol = match.groups()
            
            if number:
                tokens.append(Token("NUMBER", number, pos))
            elif identifier:
                tokens.append(Token("IDENT", identifier, pos))
            elif symbol:
                tokens.append(Token(symbol, symbol, pos))
            else:
                raise SyntaxError(f"Unexpected character at position {pos}")
            
            pos = match.end()
        tokens.append(Token("EOF", "", len(source)))
        return tokens

    def current(self) -> Token:
        return self.tokens[self.index]

    def accept(self, kind: str) -> Token | None:
        if self.current().kind == kind:
            token = self.current()
            self.index += 1
            return token
        return None

    def expect(self, kind: str) -> Token:
        token = self.accept(kind)
        if token is None:
            raise SyntaxError(f"Expected {kind}, found {self.current().kind} at position {self.current().position}")
        return token

    def parse(self) -> AST:
        statements: list[AST] = []
        while self.current().kind != "EOF":
            statements.append(self.statement())
        return AST("Program", children=statements)

    # LEVEL 6: Parentheses, Numbers, Identifiers, Unary Operators (-, !)
    def factor(self) -> AST:
        if self.accept("("):
            node = self.logical()
            self.expect(")")
            return node
        if self.accept("-"):
            return AST("UnaryOp", "-", [self.factor()])
        if self.accept("!"):
            return AST("UnaryOp", "!", [self.factor()])
        
        number = self.accept("NUMBER")
        if number:
            return AST("Number", number.value)
        
        identifier = self.accept("IDENT")
        if identifier:
            return AST("Identifier", identifier.value)
            
        raise SyntaxError(f"Expected an expression, found {self.current().kind} at position {self.current().position}")

    # LEVEL 5: Multiplication, Division, Modulo (*, /, %)
    def term(self) -> AST:
        node = self.factor()
        while self.current().kind in {"*", "/", "%"}:
            operator = self.current().kind
            self.index += 1
            node = AST("BinaryOp", operator, [node, self.factor()])
        return node

    # LEVEL 4: Addition, Subtraction (+, -)
    def expression(self) -> AST:
        node = self.term()
        while self.current().kind in {"+", "-"}:
            operator = self.current().kind
            self.index += 1
            node = AST("BinaryOp", operator, [node, self.term()])
        return node

    # LEVEL 3: Relational Comparisons (<, >, <=, >=)
    def comparison(self) -> AST:
        node = self.expression()
        while self.current().kind in {"<", ">", "<=", ">="}:
            operator = self.current().kind
            self.index += 1
            node = AST("BinaryOp", operator, [node, self.expression()])
        return node

    # LEVEL 2: Equality (==, !=)
    def equality(self) -> AST:
        node = self.comparison()
        while self.current().kind in {"==", "!="}:
            operator = self.current().kind
            self.index += 1
            node = AST("BinaryOp", operator, [node, self.comparison()])
        return node

    # LEVEL 1: Logical AND, OR (&&, ||)
    def logical(self) -> AST:
        node = self.equality()
        while self.current().kind in {"&&", "||"}:
            operator = self.current().kind
            self.index += 1
            node = AST("LogicalOp", operator, [node, self.equality()])
        return node

    # LEVEL 0: Statements (if, assignment)
    def statement(self) -> AST:
        if self.current().kind == "IDENT" and self.current().value == "if":
            self.expect("IDENT")
            self.expect("(")
            condition = self.logical()
            self.expect(")")
            
            self.expect("{")
            body = []
            while self.current().kind != "}":
                if self.current().kind == "EOF":
                    raise SyntaxError(f"Unexpected EOF inside 'if' block")
                body.append(self.statement())
            self.expect("}")
            
            return AST("IfStatement", children=[condition, AST("Block", children=body)])

        name = self.expect("IDENT").value
        self.expect("=")
        value = self.logical()
        self.expect(";")
        return AST("Assignment", children=[AST("Identifier", name), value])


def main() -> None:
    # UPDATED: Default test string now uses the new operators
    source = " ".join(sys.argv[1:]) if len(sys.argv) > 1 else "if (x <= 5 && y != 10) { result = a % b; }"
    
    try:
        ast = Parser(source).parse()
        output = {
            "ok": True, 
            "ast": ast.as_dict(), 
            "pretty": ast.pretty("", True)
        }
        
        print(json.dumps(output, indent=2))
        
    except (SyntaxError, ValueError) as exc:
        print(json.dumps({"ok": False, "error": str(exc)}, indent=2))
        raise SystemExit(1)

if __name__ == "__main__":
    main()