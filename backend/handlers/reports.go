package handlers

import (
	"media-security/db"
	"media-security/models"
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
)

func GetAllLogs(c *gin.Context) {
	var logs []models.VerificationLog
	db.DB.Preload("User").Preload("Publication").Order("created_at DESC").Limit(100).Find(&logs)
	c.JSON(http.StatusOK, logs)
}

type SourceReportRow struct {
	SourceID   uint   `json:"source_id"`
	Name       string `json:"name"`
	TrustLevel string `json:"trust_level"`
	Total      int64  `json:"total"`
	Verified   int64  `json:"verified"`
	Suspicious int64  `json:"suspicious"`
	Debunked   int64  `json:"debunked"`
}

func GetSourcesReport(c *gin.Context) {
	var rows []SourceReportRow
	db.DB.Raw(`
		SELECT
			ms.id AS source_id,
			ms.name,
			ms.trust_level,
			COUNT(p.id) AS total,
			COUNT(CASE WHEN p.status = 'verified' THEN 1 END) AS verified,
			COUNT(CASE WHEN p.status = 'suspicious' THEN 1 END) AS suspicious,
			COUNT(CASE WHEN p.status = 'debunked' THEN 1 END) AS debunked
		FROM media_sources ms
		LEFT JOIN publications p ON p.source_id = ms.id AND p.deleted_at IS NULL
		WHERE ms.deleted_at IS NULL
		GROUP BY ms.id, ms.name, ms.trust_level
		ORDER BY total DESC
	`).Scan(&rows)
	c.JSON(http.StatusOK, rows)
}

type ActivityReportRow struct {
	UserID       string `json:"user_id"`
	Username     string `json:"username"`
	Role         string `json:"role"`
	ActionsCount int64  `json:"actions_count"`
}

func GetActivityReport(c *gin.Context) {
	var rows []ActivityReportRow
	db.DB.Raw(`
		SELECT
			u.id AS user_id,
			u.username,
			u.role,
			COUNT(vl.id) AS actions_count
		FROM users u
		LEFT JOIN verification_log vl ON vl.user_id = u.id
		WHERE u.deleted_at IS NULL
		GROUP BY u.id, u.username, u.role
		ORDER BY actions_count DESC
	`).Scan(&rows)
	c.JSON(http.StatusOK, rows)
}

type DailyStat struct {
	Date  string `json:"date"`
	Count int64  `json:"count"`
}

type DashboardStatsResponse struct {
	TotalPublications    int64            `json:"total_publications"`
	TotalSources         int64            `json:"total_sources"`
	TotalUsers           int64            `json:"total_users"`
	PublicationsByStatus map[string]int64 `json:"publications_by_status"`
	SourcesByTrust       map[string]int64 `json:"sources_by_trust"`
	PublicationsByDay    []DailyStat      `json:"publications_by_day"`
}

func GetDashboardStats(c *gin.Context) {
	var totalPubs, totalSources, totalUsers int64
	db.DB.Model(&models.Publication{}).Count(&totalPubs)
	db.DB.Model(&models.MediaSource{}).Count(&totalSources)
	db.DB.Model(&models.User{}).Count(&totalUsers)

	type kvRow struct {
		Key   string
		Count int64
	}

	pubStatusMap := map[string]int64{
		"new":        0,
		"in_review":  0,
		"verified":   0,
		"suspicious": 0,
		"debunked":   0,
	}
	var pubStatusRows []kvRow
	db.DB.Model(&models.Publication{}).
		Select("status as key, COUNT(*) as count").
		Group("status").
		Scan(&pubStatusRows)
	for _, r := range pubStatusRows {
		pubStatusMap[r.Key] = r.Count
	}

	sourceTrustMap := map[string]int64{
		"trusted":    0,
		"neutral":    0,
		"suspicious": 0,
	}
	var sourceTrustRows []kvRow
	db.DB.Model(&models.MediaSource{}).
		Select("trust_level as key, COUNT(*) as count").
		Group("trust_level").
		Scan(&sourceTrustRows)
	for _, r := range sourceTrustRows {
		sourceTrustMap[r.Key] = r.Count
	}

	// Динамика публикаций за последние 7 дней
	now := time.Now().UTC()
	startDate := now.AddDate(0, 0, -6).Truncate(24 * time.Hour)

	type dayRow struct {
		Day   string
		Count int64
	}
	var dayRows []dayRow
	db.DB.Raw(`
		SELECT TO_CHAR(created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD') AS day, COUNT(*) AS count
		FROM publications
		WHERE deleted_at IS NULL AND created_at >= ?
		GROUP BY day
		ORDER BY day ASC
	`, startDate).Scan(&dayRows)

	dayCounts := make(map[string]int64, len(dayRows))
	for _, r := range dayRows {
		dayCounts[r.Day] = r.Count
	}

	daily := make([]DailyStat, 0, 7)
	for i := 0; i < 7; i++ {
		d := startDate.AddDate(0, 0, i).Format("2006-01-02")
		daily = append(daily, DailyStat{Date: d, Count: dayCounts[d]})
	}

	c.JSON(http.StatusOK, DashboardStatsResponse{
		TotalPublications:    totalPubs,
		TotalSources:         totalSources,
		TotalUsers:           totalUsers,
		PublicationsByStatus: pubStatusMap,
		SourcesByTrust:       sourceTrustMap,
		PublicationsByDay:    daily,
	})
}
