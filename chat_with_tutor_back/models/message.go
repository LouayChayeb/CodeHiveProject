package models

import "time"

type Message struct {
	ID        string    `bson:"_id,omitempty"` // MongoDB ObjectID
	RoomID    string    `bson:"roomId"`        // ID of the chat room
	SenderID  string    `bson:"senderId"`      // User who sent the message
	Username  string    `bson:"username"`      // Username of the sender
	Content   string    `bson:"content"`       // Message text
	Timestamp time.Time `bson:"timestamp"`     // Time of sending
}
