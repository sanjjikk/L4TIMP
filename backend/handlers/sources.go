package handlers

import (
	"media-security/db"
	"media-security/models"
	"net/http"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
)

func GetSources(c *gin.Context) {
	var sources []models.MediaSource
	query := db.DB.Preload("Author").Order("created_at DESC")
	if trustLevel := c.Query("trust_level"); trustLevel != "" {
		query = query.Where("trust_level = ?", trustLevel)
	}
	query.Find(&sources)
	c.JSON(http.StatusOK, sources)
}

func CreateSource(c *gin.Context) {
	var req models.CreateSourceRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	userID, _ := c.Get("userID")
	uid, _ := uuid.Parse(userID.(string))
	isActive := true
	if req.IsActive != nil {
		isActive = *req.IsActive
	}

	source := models.MediaSource{
		Name:       req.Name,
		URL:        req.URL,
		RSSURL:     req.RSSURL,
		TrustLevel: req.TrustLevel,
		IsActive:   isActive,
		AddedBy:    uid,
	}

	if err := db.DB.Create(&source).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "create failed"})
		return
	}
	c.JSON(http.StatusCreated, source)
}

func UpdateSource(c *gin.Context) {
	id := c.Param("id")
	var req models.CreateSourceRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	updates := map[string]interface{}{
		"name":        req.Name,
		"url":         req.URL,
		"rss_url":     req.RSSURL,
		"trust_level": req.TrustLevel,
	}
	if req.IsActive != nil {
		updates["is_active"] = *req.IsActive
	}

	result := db.DB.Model(&models.MediaSource{}).Where("id = ?", id).Updates(updates)
	if result.Error != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "update failed"})
		return
	}
	if result.RowsAffected == 0 {
		c.JSON(http.StatusNotFound, gin.H{"error": "source not found"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "updated"})
}

func DeleteSource(c *gin.Context) {
	id := c.Param("id")
	result := db.DB.Where("id = ?", id).Delete(&models.MediaSource{})
	if result.Error != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "delete failed"})
		return
	}
	if result.RowsAffected == 0 {
		c.JSON(http.StatusNotFound, gin.H{"error": "source not found"})
		return
	}
	c.Status(http.StatusNoContent)
}
