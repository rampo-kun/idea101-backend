const Message = require('./models/Message');

const socketHandler = (io) => {
  io.on('connection', (socket) => {
    console.log(`User Connected: ${socket.id}`);

    // --- TEXT CHAT EVENTS ---
    socket.on('join_conversation', (conversationId) => {
      socket.join(conversationId);
    });

    socket.on('send_message', async (data) => {
      const { conversationId, senderId, receiverId, text } = data;
      try {
        const newMessage = await Message.create({ conversationId, senderId, receiverId, text });
        socket.to(conversationId).emit('receive_message', newMessage);
      } catch (error) {
        console.error('Error saving message:', error);
      }
    });

    // --- WEBRTC CALLING EVENTS ---
    
    // 1. A user initiates a call
    socket.on('call_user', (data) => {
      // data contains the receiver's socket ID and the WebRTC signal (SDP offer)
      socket.to(data.userToCall).emit('incoming_call', { 
        signal: data.signalData, 
        from: data.from,
        callerName: data.callerName
      });
    });

    // 2. The receiver answers the call
    socket.on('answer_call', (data) => {
      // Send the WebRTC signal (SDP answer) back to the original caller
      socket.to(data.to).emit('call_accepted', data.signal);
    });

    // 3. Handle disconnection
    socket.on('disconnect', () => {
      console.log('User Disconnected:', socket.id);
      // You can emit an event here to end ongoing calls if a user drops
      socket.broadcast.emit('call_ended');
    });
  });
};

module.exports = socketHandler;