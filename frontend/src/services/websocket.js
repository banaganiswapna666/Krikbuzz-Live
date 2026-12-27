import { Client } from "@stomp/stompjs";

let stompClient = null;

export const connectWebSocket = (matchId, onMessage) => {

  stompClient = new Client({
    brokerURL: "ws://localhost:8081/ws",

    reconnectDelay: 5000,

    debug: (message) => {
      console.log("STOMP:", message);
    },

    onConnect: () => {
      console.log("WebSocket connected!");

      stompClient.subscribe(`/topic/match/${matchId}`, (message) => {
        console.log("Received WebSocket message:", message.body);

        const event = JSON.parse(message.body);
        onMessage(event);
      });
    },

    onWebSocketError: (error) => {
      console.error("WebSocket connection error:", error);
    },

    onWebSocketClose: (event) => {
      console.log("WebSocket connection closed:", event);
    },

    onStompError: (frame) => {
      console.error("STOMP error:", frame.headers.message);
    }
  });

  stompClient.activate();
};

export const disconnectWebSocket = () => {
  if (stompClient) {
    stompClient.deactivate();
    stompClient = null;
  }
};