package handlers

import (
	"media-security/db"
	"media-security/models"
	"net/http"
	"strconv"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
	"gorm.io/gorm"
)

func GetPublications(c *gin.Context) {
	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	limit, _ := strconv.Atoi(c.DefaultQuery("limit", "10"))
	if page < 1 {
		page = 1
	}
	if limit < 1 || limit > 100 {
		limit = 10
	}
	offset := (page - 1) * limit

	query := db.DB.Preload("Source").Preload("Author").Preload("Reviewer").Order("created_at DESC")

	if status := c.Query("status"); status != "" {
		query = query.Where("status = ?", status)
	}
	if sourceID := c.Query("source_id"); sourceID != "" {
		query = query.Where("source_id = ?", sourceID)
	}
	if search := c.Query("search"); search != "" {
		pattern := "%" + search + "%"
		query = query.Where("title ILIKE ? OR content ILIKE ?", pattern, pattern)
	}
	if fromStr := c.Query("from"); fromStr != "" {
		if t, err := time.Parse("2006-01-02", fromStr); err == nil {
			query = query.Where("created_at >= ?", t)
		}
	}
	if toStr := c.Query("to"); toStr != "" {
		if t, err := time.Parse("2006-01-02", toStr); err == nil {
			query = query.Where("created_at <= ?", t.Add(24*time.Hour))
		}
	}

	var publications []models.Publication
	query.Limit(limit).Offset(offset).Find(&publications)
	c.JSON(http.StatusOK, publications)
}

func GetPublication(c *gin.Context) {
	id := c.Param("id")
	var pub models.Publication
	result := db.DB.Preload("Source").Preload("Author").Preload("Reviewer").
		Where("id = ?", id).First(&pub)
	if result.Error == gorm.ErrRecordNotFound {
		c.JSON(http.StatusNotFound, gin.H{"error": "not found"})
		return
	}
	c.JSON(http.StatusOK, pub)
}

func CreatePublication(c *gin.Context) {
	var req models.CreatePublicationRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	userID, _ := c.Get("userID")
	uid, _ := uuid.Parse(userID.(string))

	pub := models.Publication{
		Title:       req.Title,
		Content:     req.Content,
		URL:         req.URL,
		SourceID:    req.SourceID,
		Status:      "new",
		AddedBy:     uid,
		PublishedAt: req.PublishedAt,
	}

	if err := db.DB.Create(&pub).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "create failed"})
		return
	}

	pubID := pub.ID
	db.DB.Create(&models.VerificationLog{
		PublicationID: &pubID,
		UserID:        uid,
		Action:        "PUBLICATION_CREATED",
		NewStatus:     "new",
		Comment:       "Публикация добавлена в систему",
	})

	c.JSON(http.StatusCreated, pub)
}

func UpdatePublication(c *gin.Context) {
	id := c.Param("id")
	var req models.CreatePublicationRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	result := db.DB.Model(&models.Publication{}).
		Where("id = ?", id).
		Updates(map[string]interface{}{
			"title":        req.Title,
			"content":      req.Content,
			"url":          req.URL,
			"source_id":    req.SourceID,
			"published_at": req.PublishedAt,
		})

	if result.Error != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "update failed"})
		return
	}
	if result.RowsAffected == 0 {
		c.JSON(http.StatusNotFound, gin.H{"error": "not found"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "updated"})
}

func DeletePublication(c *gin.Context) {
	id := c.Param("id")
	result := db.DB.Where("id = ?", id).Delete(&models.Publication{})
	if result.Error != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "delete failed"})
		return
	}
	if result.RowsAffected == 0 {
		c.JSON(http.StatusNotFound, gin.H{"error": "not found"})
		return
	}
	c.Status(http.StatusNoContent)
}

func UpdatePublicationStatus(c *gin.Context) {
	id := c.Param("id")
	var req models.UpdateStatusRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	var pub models.Publication
	if err := db.DB.Where("id = ?", id).First(&pub).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "not found"})
		return
	}

	oldStatus := pub.Status
	userID, _ := c.Get("userID")
	uid, _ := uuid.Parse(userID.(string))

	if err := db.DB.Model(&pub).Updates(map[string]interface{}{
		"status":      req.Status,
		"reviewed_by": uid,
	}).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "update failed"})
		return
	}

	pubID := pub.ID
	db.DB.Create(&models.VerificationLog{
		PublicationID: &pubID,
		UserID:        uid,
		Action:        "STATUS_CHANGED",
		OldStatus:     oldStatus,
		NewStatus:     req.Status,
		Comment:       req.Comment,
	})

	c.JSON(http.StatusOK, gin.H{"message": "status updated", "status": req.Status})
}

func GetPublicationLog(c *gin.Context) {
	id := c.Param("id")
	var logs []models.VerificationLog
	db.DB.Preload("User").Where("publication_id = ?", id).Order("created_at DESC").Find(&logs)
	c.JSON(http.StatusOK, logs)
}
