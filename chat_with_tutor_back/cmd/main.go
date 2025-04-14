package main

import (
	"github.com/hudl/fargo"
	"chat_with_tutor_back/internal/ws"
	"chat_with_tutor_back/router"
	"github.com/joho/godotenv"
	"log"
)

func init() {
	// Load environment variables from .env file
	if err := godotenv.Load(); err != nil {
		log.Println("Warning: No .env file found. Using system environment variables.")
	}

	
}

func main() {
    conn := fargo.NewConn("http://localhost:8761/eureka")

    instance := fargo.Instance{
        HostName:         "chat-microservice",
        App:              "chat-ms",
        IPAddr:           "127.0.0.1",
        Port:             8080,
        VipAddress:       "GO-chat",
        DataCenterInfo:   fargo.DataCenterInfo{Name: fargo.MyOwn},
        Status:           fargo.UP,
    }

    err := conn.RegisterInstance(&instance)
    if err != nil {
        log.Fatal("Failed to register:", err)
    }

    log.Println("Successfully registered with Eureka")
	hub := ws.NewHub()
	wsHandler := ws.NewHandler(hub)
	go hub.Run()

	router.InitRouter(wsHandler)
	router.Start("0.0.0.0:8080")
}
