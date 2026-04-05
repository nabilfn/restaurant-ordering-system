const setupOrderSocket = (io) => {
  io.on('connection', (socket) => {
    console.log('Client connected:', socket.id);

    // Join a role-based room
    socket.on('join_room', (role) => {
      socket.join(role);
      console.log(`${socket.id} joined room: ${role}`);
    });

    socket.on('disconnect', () => {
      console.log('Client disconnected:', socket.id);
    });
  });
};

module.exports = setupOrderSocket;