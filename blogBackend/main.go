package main

import (
	"github.com/hudl/fargo"

	"blogBackend/database"
	"blogBackend/router"
	"github.com/gofiber/fiber/v2"
	"github.com/gofiber/fiber/v2/middleware/cors"
	"github.com/gofiber/fiber/v2/middleware/logger"

	//"fmt"
	"log"
)

//go run dev

func main() {
	conn := fargo.NewConn("http://localhost:8761/eureka")

	instance := fargo.Instance{
		HostName:       "localhost",
		App:            "blog-ms",
		IPAddr:         "127.0.0.1",
		Port:           8000,
		PortEnabled:    true,
		VipAddress:     "blog-ms",
		DataCenterInfo: fargo.DataCenterInfo{Name: fargo.MyOwn},
		Status:         fargo.UP,
	}

	err := conn.RegisterInstance(&instance)
	if err != nil {
		log.Fatal("Failed to register:", err)
	}
	// Initialize database connection
	database.ConnectDB()
	defer database.CloseDB()

	// Create Fiber app
	app := fiber.New()
	app.Use(logger.New())

	app.Use(cors.New(cors.Config{
		AllowOrigins: "*",
		AllowMethods: "GET,POST,PUT,DELETE,OPTIONS",
		AllowHeaders: "Content-Type, Authorization",
	}))

	// Health check route
	router.SetupRouter(app)
	// Start server
	log.Println("Server running on port 8000")
	log.Fatal(app.Listen(":8000"))

}
