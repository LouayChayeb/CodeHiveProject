package database

import (
	"chat_with_tutor_back/models"
	"context"
	"go.mongodb.org/mongo-driver/bson"
	"go.mongodb.org/mongo-driver/mongo"
	"time"
)

type MessageRepository struct {
	Collection *mongo.Collection
}

func NewMessageRepository() *MessageRepository {
	return &MessageRepository{
		Collection: OpenCollection(Client, "messages"),
	}
}

// Save a new message to MongoDB
func (repo *MessageRepository) SaveMessage(msg models.Message) error {
	msg.Timestamp = time.Now()
	_, err := repo.Collection.InsertOne(context.TODO(), msg)
	return err
}

// Fetch messages from a room (to load previous messages)
func (repo *MessageRepository) GetMessagesByRoomID(roomID string) ([]models.Message, error) {
	var messages []models.Message
	cursor, err := repo.Collection.Find(context.TODO(), bson.M{"roomId": roomID})
	if err != nil {
		return nil, err
	}
	err = cursor.All(context.TODO(), &messages)
	return messages, err
}
