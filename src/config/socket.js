const socketIo = require("socket.io");

// In-memory store
const rooms = new Map();

function getRoom(roomId) {
  if (!rooms.has(roomId)) {
    rooms.set(roomId, {
      id: roomId,
      users: new Map(),
      messages: [],
    });
  }
  return rooms.get(roomId);
}

function initSocket(server) {
  const io = socketIo(server, {
    cors: {
      origin: process.env.CLIENT_URL || "http://localhost:5173",
      methods: ["GET", "POST", "PUT", "DELETE"],
    },
  });

  io.on("connection", (socket) => {
    console.log("New user connected:", socket.id);

    // JOIN ROOM
    socket.on("join_room", ({ roomId, username }) => {
      const room = getRoom(roomId);
      room.users.set(socket.id, { username, socketId: socket.id });
      socket.join(roomId);

      io.to(roomId).emit("user_joined", {
        username,
        message: `${username} joined the chat.`,
        users: Array.from(room.users.values()),
        roomId,
      });

      socket.emit("message_history", room.messages);
      socket.emit("active_users", Array.from(room.users.values()));

      console.log(`${username} joined room ${roomId}.`);
    });

    // SEND MESSAGE
    socket.on("send_message", ({ roomId, text }) => {
      const room = rooms.get(roomId);
      if (!room) return;
      const user = room.users.get(socket.id);
      if (!user) return;

      const message = {
        id: Date.now(),
        username: user.username,
        text,
        timestamp: new Date(),
        socketId: socket.id,
      };

      room.messages.push(message);
      io.to(roomId).emit("receive_message", message);
      console.log(`${user.username} in ${roomId}: ${text}`);
    });

    // DIRECT MESSAGE
    socket.on("direct_message", ({ toSocketId, text }) => {
      const sender = [...rooms.values()]
        .flatMap((room) => [...room.users.values()])
        .find((u) => u.socketId === socket.id);
      if (!sender) return;

      const message = {
        id: Date.now(),
        from: sender.socketId,
        to: toSocketId,
        username: sender.username,
        text,
        timestamp: new Date(),
      };

      socket.emit("direct_message", message);
      io.to(toSocketId).emit("direct_message", message);

      console.log(`Direct message from ${sender.username} → ${toSocketId}: ${text}`);
    });

    // UPDATE MESSAGE
    socket.on("update_message", ({ roomId, messageId, newText }) => {
      const room = rooms.get(roomId);
      if (!room) return;

      const message = room.messages.find((m) => m.id === messageId);
      if (message) {
        message.text = newText;
        io.to(roomId).emit("message_updated", message);
        console.log(`Message ${messageId} updated in ${roomId}`);
      }
    });

    // DELETE MESSAGE
    socket.on("delete_message", ({ roomId, messageId }) => {
      const room = rooms.get(roomId);
      if (!room) return;

      room.messages = room.messages.filter((m) => m.id !== messageId);
      io.to(roomId).emit("message_deleted", messageId);
      console.log(`Message ${messageId} deleted in ${roomId}`);
    });

    // DISCONNECT
    socket.on("disconnect", () => {
      for (const [roomId, room] of rooms.entries()) {
        if (room.users.has(socket.id)) {
          const user = room.users.get(socket.id);
          room.users.delete(socket.id);

          io.to(roomId).emit("user_left", {
            username: user.username,
            message: `${user.username} left the chat.`,
            users: Array.from(room.users.values()),
            roomId,
          });

          console.log(`${user.username} disconnected from ${roomId}`);

          if (room.users.size === 0) {
            rooms.delete(roomId);
            console.log(`Deleted empty room ${roomId}`);
          }
          break;
        }
      }
    });
  });
}

module.exports = initSocket;