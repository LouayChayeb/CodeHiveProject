package main

import (
	routes "authBackend/routes"
	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
	"github.com/hudl/fargo"
	"github.com/joho/godotenv"
	"log"
	"os"
	"time"
)

func init() {
	if err := godotenv.Load(); err != nil {
		log.Println("Warning: No .env file found. Using system environment variables.")
	}
}

func main() {

	log.Println("Successfully registered with Eureka")
	port := os.Getenv("PORT")
	if port == "" {
		port = "9000"

	}

	secret := os.Getenv("SECRET_KEY")
	if secret == "" {
		log.Fatal("Error: SECRET_KEY is not set. Exiting application.")
	}
	conn := fargo.NewConn("http://localhost:8761/eureka")

	instance := fargo.Instance{
		HostName:       "localhost",
		App:            "auth-ms",
		IPAddr:         "127.0.0.1",
		Port:           9000,
		PortEnabled:    true,
		VipAddress:     "auth-ms",
		DataCenterInfo: fargo.DataCenterInfo{Name: fargo.MyOwn},
		Status:         fargo.UP,
	}

	err := conn.RegisterInstance(&instance)
	if err != nil {
		log.Fatal("Failed to register:", err)
	}
	router := gin.New()
	router.Use(gin.Logger())

	// Explicit CORS settings
	router.Use(cors.New(cors.Config{
		AllowOrigins:     []string{"http://localhost:3000"}, // Allow frontend
		AllowMethods:     []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"},
		AllowHeaders:     []string{"Origin", "Content-Type", "Authorization"},
		ExposeHeaders:    []string{"Content-Length"},
		AllowCredentials: true,
		MaxAge:           12 * time.Hour,
	}))

	routes.AuthRoutes(router)
	routes.UserRoutes(router)

	router.GET("/api1", func(c *gin.Context) {
		c.JSON(200, gin.H{"status": "all good for api 1"})
	})
	router.GET("/api2", func(c *gin.Context) {
		c.JSON(200, gin.H{"status": "all good for api 2"})
	})

	log.Println("Server running on port:", port)
	router.Run(":" + port)
}
