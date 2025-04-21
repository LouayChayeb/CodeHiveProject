package routes

import (
	"authBackend/middleware"
	"github.com/gin-gonic/gin"
)

func UserRoutes(incomingRoute *gin.Engine) {
	incomingRoute.Use(middleware.Authenticate())

	//incomingRoute.GET("/users/:user_id", controller.GetUser())

	//incomingRoute.GET("/users/getAllTutors", controller.GetAllTutors())

}
