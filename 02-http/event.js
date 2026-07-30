import EventEmitter from "node:events";

const emitter = new EventEmitter();

emitter.on("welcome", (name) => {
  console.log(`Welcome ${name}!`);
});

emitter.emit("welcome", "Sanaz");

emitter.on("welcome", (name) => {
  console.log(`Have a great day, ${name}!`);
});
