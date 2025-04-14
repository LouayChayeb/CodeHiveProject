package ws

import (
	"chat_with_tutor_back/models"
	"log"

	"chat_with_tutor_back/database"
	"github.com/gorilla/websocket"
)

type Client struct {
	Conn     *websocket.Conn
	Message  chan *Message
	ID       string `json:"id"`
	RoomID   string `json:"roomId"`
	Username string `json:"username"`
}

type Message struct {
	Content  string `json:"content"`
	RoomID   string `json:"roomId"`
	Username string `json:"username"`
	SenderID string `json:"senderId"`
}

func (c *Client) writeMessage() {
	defer func() {
		c.Conn.Close()
	}()

	for {
		message, ok := <-c.Message
		if !ok {
			return
		}

		c.Conn.WriteJSON(message)
	}
}

func (c *Client) readMessage(hub *Hub) {
	defer func() {
		hub.Unregister <- c
		c.Conn.Close()
	}()
	messageRepo := database.NewMessageRepository()
	for {
		_, m, err := c.Conn.ReadMessage()
		if err != nil {
			if websocket.IsUnexpectedCloseError(err, websocket.CloseGoingAway, websocket.CloseAbnormalClosure) {
				log.Printf("error: %v", err)
			}
			break
		}

		// Construct the message with sender ID
		msg := &Message{
			Content:  string(m),
			RoomID:   c.RoomID,
			Username: c.Username,
			SenderID: c.ID,
		}
		// Save message to MongoDB
		err = messageRepo.SaveMessage(models.Message{
			Content:  msg.Content,
			RoomID:   msg.RoomID,
			Username: msg.Username,
			SenderID: msg.SenderID,
		})
		if err != nil {
			log.Println("Failed to save message:", err)
		}

		hub.Broadcast <- msg
	}
}
