import io from "socket.io-client";


const socket = io(`${import.meta.env.VITE_API}`, {
  withCredentials: true,
  autoConnect: false,
});
socket.on("connect", () => {
  console.log("Socket connected:", socket.id);
});
export default socket;
