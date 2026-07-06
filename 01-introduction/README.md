# Day 1 - Introduction to Node.js

## What is Node.js?

Node.js is a **JavaScript runtime environment** that allows JavaScript code to run outside of a web browser.

Before Node.js, JavaScript was mainly used for building interactive websites in the browser. With Node.js, JavaScript can also be used to build backend applications, APIs, command-line tools, automation scripts, and many other server-side applications.

Node.js is **not**:
- A programming language
- A framework
- A library

It is a runtime that executes JavaScript using Google's **V8 JavaScript Engine**.

---

## Why was Node.js created?

Before Node.js, developers usually used:

- JavaScript for the frontend
- PHP, Java, Python, Ruby, or C# for the backend

This meant developers often had to learn different languages for client-side and server-side development.

Node.js solved this problem by allowing JavaScript to run on the server as well.

Another important goal of Node.js was improving the handling of many simultaneous I/O operations such as:

- Reading files
- Database queries
- Network requests
- API calls

Instead of blocking while waiting for these operations to finish, Node.js can continue handling other tasks, making it highly efficient for web applications.

---

## What is a Runtime?

A runtime is the environment where a program executes.

JavaScript cannot run by itself. It always needs a runtime.

Common JavaScript runtimes include:

- Web browsers (Chrome, Firefox, Safari, Edge)
- Node.js

Both can execute JavaScript, but they provide different APIs.

---

## JavaScript vs Node.js

JavaScript is the programming language.

Node.js is the runtime that executes JavaScript and provides additional features for interacting with the operating system.

Think of it like this:

```
JavaScript
      │
      ├──────────────► Browser Runtime
      │                 + Browser APIs
      │
      └──────────────► Node.js Runtime
                        + Node APIs
```

---

## Browser APIs

When JavaScript runs inside a browser, the browser provides APIs such as:

- document
- window
- localStorage
- navigator
- history
- location

Example:

```js
document.querySelector("button");
```

These APIs do **not** belong to JavaScript itself.

---

## Node.js APIs

When JavaScript runs in Node.js, Node provides APIs that allow interaction with the operating system.

Examples include:

- fs (File System)
- path
- process
- os
- http
- crypto

Example:

```js
console.log(process.platform);
```

or

```js
import fs from "node:fs";
```

These APIs are provided by Node.js, not by JavaScript.

---

## APIs available in both Browser and Node.js

Some APIs are available in both environments.

Examples:

- fetch
- console
- setTimeout
- URL

Although they exist in both runtimes, they are still provided by the runtime—not by the JavaScript language itself.

---

## JavaScript Built-in Features

These features are part of the JavaScript language itself.

Examples:

- Variables
- Functions
- Arrays
- Objects
- Classes
- Promise
- JSON
- Math

Example:

```js
const numbers = [1, 2, 3];

const doubled = numbers.map(number => number * 2);
```

---

## My Key Takeaways

Today I learned that:

- Node.js is a JavaScript runtime.
- JavaScript is only the language.
- Browser and Node.js are different runtimes.
- Every runtime provides its own APIs.
- Browser APIs and Node APIs are different.
- Some APIs (like fetch and console) exist in both runtimes.
- JavaScript itself only contains the language features defined by the ECMAScript specification.

---

## First Node.js Program

```js
console.log("Hello Node");
```

Run it with:

```bash
node app.js
```

---

## Commands Used Today

Initialize a project:

```bash
npm init -y
```

Run a JavaScript file:

```bash
node app.js
```

Check Node.js version:

```bash
node -v
```

Check npm version:

```bash
npm -v
```

Start the Node.js REPL:

```bash
node
```

Exit the REPL:

```text
.exit
```

---

## Summary

Day 1 was focused on understanding the fundamentals of Node.js rather than building applications.

The most important lesson was understanding the difference between:

- JavaScript (the language)
- Node.js (the runtime)
- Browser APIs
- Node.js APIs

This foundation will make learning modules, npm, file systems, HTTP servers, and backend development much easier in the following days.
