'use client';

import { useEffect, useState, useRef } from "react";
import { FaPhone, FaCreditCard } from "react-icons/fa6";
import Link from "next/link";

interface Room {
  room_id: string;
  room_name: string;
  user1_id: string;
  user2_id: string;
}

interface Message {
  content: string;
  senderId: string;
}
const getSecondUserID = (room: Room, currentUserID: string | null) => {
  if (!currentUserID) return null;
  return currentUserID === room.user1_id ? room.user2_id : room.user1_id;
};
const AllChats = () => {
  const WS_BASE_URL = process.env.NEXT_PUBLIC_WS_BASE_URL;
  const [isTutor, setIsTutor] = useState(false);
  const [currentUserID, setCurrentUserID] = useState<string | null>(null);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const wsRef = useRef<WebSocket | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);


  useEffect(() => {
    const fetchCurrentUserID = async () => {
      try {
        const response = await fetch(process.env.NEXT_PUBLIC_GET_CURRENT_ID as string, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        });
        if (!response.ok) throw new Error("Failed to fetch current user");

        const data = await response.json();
        setCurrentUserID(data.userID);
        setIsTutor(data.usertype === 'TUTOR');
      } catch (err) {
        console.error("Error fetching current user:", err);
      }
    };
    fetchCurrentUserID();
  }, []);
  const handleSendPaymentRequest = async () => {
    if (!selectedRoom || !currentUserID) return;

    try {
      const otherUserId = getSecondUserID(selectedRoom, currentUserID);
      if (!otherUserId) throw new Error("Could not determine other user");

      console.log("Payment Participants:", {
        currentUser: {
          id: currentUserID,
          type: isTutor ? 'TUTOR' : 'STUDENT'
        },
        otherUser: {
          id: otherUserId,
          type: isTutor ? 'STUDENT' : 'TUTOR'
        },
        roomInfo: {
          id: selectedRoom.room_id,
          name: selectedRoom.room_name
        }
      });

      // Determine payment flow
      let fromUserId, toUserId;
      if (isTutor) {
        fromUserId = otherUserId; // Student pays
        toUserId = currentUserID; // Tutor receives
      } else {
        fromUserId = currentUserID; // Student pays
        toUserId = otherUserId; // Tutor receives
      }

      console.log("Payment Direction:", {
        from: fromUserId,
        to: toUserId
      });

      const successUrl = `${window.location.origin}/payment-success?session_id={CHECKOUT_SESSION_ID}`;
      const cancelUrl = `${window.location.origin}/allchat`;

      const response = await fetch("http://localhost:8050/api/payment/create-payment-session", {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({
          fromUserId: fromUserId,
          toUserId: toUserId,
          roomId: selectedRoom.room_id,
          success_url: successUrl,
          cancel_url: cancelUrl
        }),
      });

      if (!response.ok) throw new Error("Payment session creation failed");

      const { url } = await response.json();
      window.open(url, '_blank');

    } catch (err) {
      console.error("Payment error:", err);
      setError(err instanceof Error ? err.message : "Payment failed");
    }
  };

  useEffect(() => {
    const fetchRooms = async () => {
      try {
        const response = await fetch(process.env.NEXT_PUBLIC_GET_ROOMS as string, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        });
        if (!response.ok) throw new Error("Failed to fetch rooms");
        const data = await response.json();
        setRooms(data);
        if (data.length > 0) setSelectedRoom(data[0]);
      } catch (err) {
        setError("Error fetching rooms");
      } finally {
        setLoading(false);
      }
    };
    fetchRooms();
  }, []);

  const fetchMessages = async (roomId: string) => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_GET_MESSAGES}${roomId}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });
      if (!response.ok) throw new Error("Failed to fetch messages");

      const data = await response.json();
      if (Array.isArray(data)) {
        const parsedMessages = data.map((msg: { Content: string; SenderID: string }) => {
          let content = msg.Content;
          try {
            const parsedContent = JSON.parse(content);
            content = parsedContent?.content ?? content;
          } catch (error) {
            console.error("Error parsing message content:", error);
          }

          return { content, senderId: msg.SenderID };
        });
        setMessages(parsedMessages);
      } else {
        console.error("Invalid data structure:", data);
      }
    } catch (err) {
      console.error("Error fetching messages:", err);
    }
  };

  const handleRoomSelect = (room: Room) => {
    setSelectedRoom(room);
    setMessages([]);
    fetchMessages(room.room_id);

    const token = localStorage.getItem("token");
    if (!token) return;

    if (wsRef.current) wsRef.current.close();

    const ws = new WebSocket(`${WS_BASE_URL}/joinRoom/${room.room_id}?token=${token}`);
    wsRef.current = ws;

    ws.onmessage = (event) => {
      try {
        const parsedData = JSON.parse(event.data);
        let messageContent = parsedData?.content;
        if (typeof messageContent === "string") {
          try {
            const innerContent = JSON.parse(messageContent);
            messageContent = innerContent?.content ?? messageContent;
          } catch { }
        }
        if (typeof messageContent === "string" && parsedData.senderId) {
          setMessages((prevMessages) => [
            ...prevMessages,
            { content: messageContent, senderId: parsedData.senderId },
          ]);
        }
      } catch (err) {
        console.error("Error parsing WebSocket message:", err);
      }
    };

    ws.onerror = (error) => console.error("WebSocket error:", error);
    ws.onclose = () => console.log(`Disconnected from room ${room.room_name}`);
  };

  const handleSendMessage = () => {
    if (!newMessage.trim() || !wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) {
      console.log("No message or WebSocket not open");
      return;
    }

    const messageData = { content: newMessage };
    wsRef.current.send(JSON.stringify(messageData));
    setMessages((prevMessages) => [
      ...prevMessages,
      { content: newMessage, senderId: currentUserID || "" },
    ]);
    setNewMessage("");
  };

  const handleCall = () => {
    alert("Call functionality not implemented yet!");
  };

  return (
    <div className="flex h-[calc(100vh-8rem)] bg-gray-900 text-white mx-auto max-w-7xl mt-16 mb-8">
      {/* Sidebar */}
      <div className="w-72 bg-gray-800 border-r border-gray-700 flex flex-col">
        <div className="p-4 bg-gray-900 border-b border-gray-700">
          <h1 className="text-xl font-bold">Direct Messages</h1>
        </div>
        <div className="flex-1 overflow-y-auto">
          {loading && <p className="text-center p-4 text-gray-400">Loading...</p>}
          {error && <p className="text-center p-4 text-red-400">{error}</p>}
          {!loading && !error && rooms.length === 0 && (
            <p className="text-center p-4 text-gray-400">No chats available</p>
          )}
          {!loading && !error && rooms.map((room) => (
            <div
              key={room.room_id}
              onClick={() => handleRoomSelect(room)}
              className={`flex items-center p-3 mx-2 my-1 rounded-lg cursor-pointer hover:bg-gray-700 ${selectedRoom?.room_id === room.room_id ? "bg-gray-700" : "bg-gray-800"}`}
            >
              <span className="w-2 h-2 bg-blue-500 rounded-full mr-3" />
              <h2 className="text-sm font-medium truncate">{room.room_name}</h2>
            </div>
          ))}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        {selectedRoom ? (
          <>
            <div className="p-4 bg-gray-800 border-b border-gray-700 flex justify-between items-center">
              <h2 className="text-lg font-semibold">#{selectedRoom.room_name}</h2>
              <div className="flex items-center gap-3">
                <Link
                  href={process.env.NEXT_PUBLIC_MEET_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 rounded-full bg-gray-700 text-white hover:bg-gray-600 transition-colors duration-200"
                  title="Start Video Call"
                >
                  <FaPhone size={16} className="text-blue-400" />
                </Link>
                {!isTutor && (
                  <button
                    onClick={handleSendPaymentRequest}
                    className="p-2 rounded-full bg-gray-700 text-white hover:bg-gray-600 transition-colors duration-200"
                    title="Request Payment"
                  >
                    <FaCreditCard size={16} className="text-green-400" />
                  </button>
                )}
              </div>
            </div>

            <div className="flex-1 p-4 overflow-y-auto bg-gray-900">
              {messages.map((message, index) => {
                const isCurrentUser = message.senderId === currentUserID;
                return (
                  <div
                    key={index}
                    className={`flex ${isCurrentUser ? "justify-end" : "justify-start"} mb-4`}
                  >
                    <div
                      className={`max-w-md p-3 rounded-lg ${isCurrentUser
                        ? "bg-blue-600 text-white"
                        : "bg-gray-700 text-gray-200"
                        }`}
                    >
                      <p>{message.content}</p>
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            <div className="p-4 bg-gray-800 border-t border-gray-700">
              <div className="flex items-center bg-gray-700 rounded-lg">
                <textarea
                  className="w-full p-3 bg-transparent resize-none focus:outline-none text-gray-200 placeholder-gray-400"
                  placeholder={`Message #${selectedRoom.room_name}`}
                  rows={1}
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleSendMessage();
                    }
                  }}
                />
                <button
                  onClick={handleSendMessage}
                  className="px-4 py-2 text-blue-400 hover:text-blue-300"
                >
                  Send
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center bg-gray-900">
            <p className="text-gray-400">Select a chat to start messaging</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AllChats;
