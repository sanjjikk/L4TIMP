package main

import (
	"log"
	"media-security/db"
	"media-security/handlers"
	"media-security/middleware"
	"os"
	"sync"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/joho/godotenv"
	"golang.org/x/time/rate"
)

func main() {
	_ = godotenv.Load()
	db.Connect()

	r := gin.Default()

	// CORS
	r.Use(func(c *gin.Context) {
		origin := c.GetHeader("Origin")
		if origin == "" {
			origin = "http://localhost:3000"
		}
		c.Header("Access-Control-Allow-Origin", origin)
		c.Header("Access-Control-Allow-Methods", "GET,POST,PUT,PATCH,DELETE,OPTIONS")
		c.Header("Access-Control-Allow-Headers", "Authorization,Content-Type")
		c.Header("Access-Control-Allow-Credentials", "true")
		if c.Request.Method == "OPTIONS" {
			c.AbortWithStatus(204)
			return
		}
		c.Next()
	})

	api := r.Group("/api")
	api.GET("/health", func(c *gin.Context) {
		c.JSON(200, gin.H{"status": "ok"})
	})

	// Auth routes
	auth := api.Group("/auth")
	{
		auth.POST("/register", handlers.Register)
		auth.POST("/login", rateLimitMiddleware(), handlers.Login)
		auth.POST("/refresh", handlers.Refresh)
		auth.POST("/logout", handlers.Logout)
	}

	// User routes
	users := api.Group("/users", middleware.AuthRequired())
	{
		users.GET("", middleware.RoleRequired("admin"), handlers.GetUsers)
		users.GET("/me", handlers.GetMe)
		users.GET("/:id", middleware.RoleRequired("admin"), handlers.GetUserByID)
		users.PUT("/:id", middleware.RoleRequired("admin"), handlers.UpdateUser)
		users.DELETE("/:id", middleware.RoleRequired("admin"), handlers.DeleteUser)
	}

	// Sources routes
	sources := api.Group("/sources", middleware.AuthRequired())
	{
		sources.GET("", handlers.GetSources)
		sources.POST("", middleware.RoleRequired("admin"), handlers.CreateSource)
		sources.PUT("/:id", middleware.RoleRequired("admin", "editor"), handlers.UpdateSource)
		sources.DELETE("/:id", middleware.RoleRequired("admin"), handlers.DeleteSource)
	}

	// Publications routes
	pubs := api.Group("/publications", middleware.AuthRequired())
	{
		pubs.GET("", handlers.GetPublications)
		pubs.GET("/:id", handlers.GetPublication)
		pubs.POST("", middleware.RoleRequired("editor", "admin"), handlers.CreatePublication)
		pubs.PUT("/:id", middleware.RoleRequired("editor", "admin"), handlers.UpdatePublication)
		pubs.DELETE("/:id", middleware.RoleRequired("admin"), handlers.DeletePublication)
		pubs.PATCH("/:id/status", middleware.RoleRequired("verifier", "admin"), handlers.UpdatePublicationStatus)
		pubs.GET("/:id/log", middleware.RoleRequired("verifier", "admin"), handlers.GetPublicationLog)
	}

	// Dashboard stats (all authenticated users)
	api.GET("/stats", middleware.AuthRequired(), handlers.GetDashboardStats)

	// Audit log & Reports (admin)
	api.GET("/log", middleware.AuthRequired(), middleware.RoleRequired("admin"), handlers.GetAllLogs)
	reports := api.Group("/reports", middleware.AuthRequired(), middleware.RoleRequired("admin"))
	{
		reports.GET("/sources", handlers.GetSourcesReport)
		reports.GET("/activity", handlers.GetActivityReport)
	}

	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}
	if err := r.Run(":" + port); err != nil {
		log.Fatal("Server failed to start:", err)
	}
}

// Rate limiting — max 5 запросов за 15 минут с одного IP (потокобезопасно)
type rateLimiterEntry struct {
	limiter  *rate.Limiter
	lastSeen time.Time
}

var (
	ipLimiters = make(map[string]*rateLimiterEntry)
	ipMu       sync.Mutex
)

func rateLimitMiddleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		ip := c.ClientIP()
		ipMu.Lock()
		entry, exists := ipLimiters[ip]
		if !exists {
			entry = &rateLimiterEntry{
				limiter: rate.NewLimiter(rate.Every(3*time.Minute), 5),
			}
			ipLimiters[ip] = entry
		}
		entry.lastSeen = time.Now()
		allowed := entry.limiter.Allow()
		ipMu.Unlock()

		if !allowed {
			c.JSON(429, gin.H{"error": "too many attempts, try again later"})
			c.Abort()
			return
		}
		c.Next()
	}
}
