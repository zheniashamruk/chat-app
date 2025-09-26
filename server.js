const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static("public"));

let messages = []; // все сообщения хранятся здесь

io.on("connection", (socket) => {
  console.log("Пользователь подключился");

  // Отправляем все предыдущие сообщения новому пользователю
  messages.forEach(msg => socket.emit("chat message", msg));

  // Новое сообщение
  socket.on("chat message", (msg) => {
    msg.id = messages.length;
    msg.reactions = {}; // счетчики реакций
    messages.push(msg);
    io.emit("chat message", msg);
  });

  // Добавление реакции
  socket.on("add reaction", ({ id, emoji }) => {
    const msg = messages[id];
    if (!msg) return;
    if (!msg.reactions[emoji]) msg.reactions[emoji] = 0;
    msg.reactions[emoji]++;
    io.emit("update reaction", id, emoji, msg.reactions[emoji]);
  });

  socket.on("disconnect", () => {
    console.log("Пользователь отключился");
  });
});

server.listen(3000, () => {
  console.log("Сервер запущен на http://localhost:3000");
});

