## Global Objects in Node.js

In a web browser, the global object is `window`.

Example:

```js
console.log(window);
```

In Node.js, there is **no** `window` object.

Trying to access it will throw an error:

```js
console.log(window);
```

Output:

```text
ReferenceError: window is not defined
```

Instead, Node.js provides the `global` object.

Example:

```js
console.log(global);
```

Modern JavaScript also introduces `globalThis`, which is a standard way to access the global object across different runtimes.

In Node.js:

```js
console.log(global === globalThis);
```

Output:

```text
true
```

This means that `global` and `globalThis` refer to the same global object in Node.js.

### Key Takeaways

- `window` is a Browser API and does not exist in Node.js.
- `global` is Node.js's global object.
- `globalThis` is the standard global object available in both browsers and Node.js.
- Using `globalThis` makes code more portable across different JavaScript runtimes.
