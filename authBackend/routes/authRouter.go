package routes

import (
	controller "authBackend/controllers"
	"authBackend/helpers"
	"github.com/gin-gonic/gin"
	"net/http"
	"strings"
)

func AuthRoutes(incomingRoutes *gin.Engine) {
	incomingRoutes.POST("users/signup", controller.Signup())
	incomingRoutes.POST("users/login", controller.Login())

	incomingRoutes.POST("users/adminlogin", controller.AdminLogin())
	incomingRoutes.PUT("users/updateToTutor/:user_id", controller.UpgradeUserToTutor())
	incomingRoutes.GET("users/getAllTutors", controller.GetAllTutors())
	incomingRoutes.GET("/users", controller.GetUsers())

	incomingRoutes.POST("sendRequest", controller.SendTutorRequest())
	incomingRoutes.DELETE("deleteRequest/:request_id", controller.DeleteTutorRequest())
	incomingRoutes.GET("/users/:user_id", controller.GetUser())

	incomingRoutes.GET("getAllRequests", controller.GetAllTutorRequests())


	incomingRoutes.GET("/users/username", controller.GetUserDetailByName())

	incomingRoutes.POST("users/validate-token", func(c *gin.Context) {

		token := c.GetHeader("Authorization")

		if token == "" {
			c.JSON(http.StatusBadRequest, gin.H{"message": "Authorization token is required"})
			return
		}

		if strings.HasPrefix(token, "Bearer ") {
			token = token[7:]
		}

		claims, msg := helpers.ValidateToken(token)
		if msg != "" {
			c.JSON(http.StatusUnauthorized, gin.H{"message": msg})
			return
		}

		c.JSON(http.StatusOK, gin.H{
			"message": "Token is valid",
			"claims":  claims,
		})
	})

}
