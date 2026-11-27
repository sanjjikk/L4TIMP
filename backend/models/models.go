package models

import (
	"time"

	"github.com/google/uuid"
	"gorm.io/gorm"
)

// ───── User ─────

type User struct {
	ID           uuid.UUID      `gorm:"type:uuid;primaryKey;default:gen_random_uuid()" json:"id"`
	Username     string         `gorm:"type:varchar(100);uniqueIndex;not null"         json:"username"`
	Email        string         `gorm:"type:varchar(255);uniqueIndex;not null"         json:"email"`
	PasswordHash string         `gorm:"type:varchar(255);not null"                     json:"-"`
	Role         string         `gorm:"type:user_role;default:'editor'"                json:"role"`
	IsActive     bool           `gorm:"default:true"                                   json:"is_active"`
	CreatedAt    time.Time      `                                                      json:"created_at"`
	UpdatedAt    time.Time      `                                                      json:"updated_at"`
	DeletedAt    gorm.DeletedAt `gorm:"index"                                          json:"-"`

	MediaSources  []MediaSource  `gorm:"foreignKey:AddedBy" json:"-"`
	Publications  []Publication  `gorm:"foreignKey:AddedBy" json:"-"`
	RefreshTokens []RefreshToken `gorm:"foreignKey:UserID"  json:"-"`
}

func (User) TableName() string { return "users" }

// ───── MediaSource ─────

type MediaSource struct {
	ID         uint           `gorm:"primaryKey;autoIncrement"         json:"id"`
	Name       string         `gorm:"type:varchar(255);not null"       json:"name"`
	URL        string         `gorm:"not null"                         json:"url"`
	RSSURL     *string        `gorm:"column:rss_url"                   json:"rss_url,omitempty"`
	TrustLevel string         `gorm:"type:trust_level;default:'neutral'" json:"trust_level"`
	IsActive   bool           `gorm:"default:true"                     json:"is_active"`
	AddedBy    uuid.UUID      `gorm:"type:uuid"                        json:"added_by"`
	CreatedAt  time.Time      `                                        json:"created_at"`
	UpdatedAt  time.Time      `                                        json:"updated_at"`
	DeletedAt  gorm.DeletedAt `gorm:"index"                            json:"-"`

	Author       User          `gorm:"foreignKey:AddedBy" json:"author,omitempty"`
	Publications []Publication `gorm:"foreignKey:SourceID" json:"-"`
}

func (MediaSource) TableName() string { return "media_sources" }

// ───── Publication ─────

type Publication struct {
	ID          uint           `gorm:"primaryKey;autoIncrement"      json:"id"`
	Title       string         `gorm:"type:varchar(500);not null"    json:"title"`
	Content     string         `gorm:"not null"                      json:"content"`
	URL         string         `gorm:"not null"                      json:"url"`
	SourceID    uint           `                                      json:"source_id"`
	Status      string         `gorm:"type:pub_status;default:'new'" json:"status"`
	AddedBy     uuid.UUID      `gorm:"type:uuid"                     json:"added_by"`
	ReviewedBy  *uuid.UUID     `gorm:"type:uuid"                     json:"reviewed_by,omitempty"`
	PublishedAt *time.Time     `                                      json:"published_at,omitempty"`
	CreatedAt   time.Time      `                                      json:"created_at"`
	UpdatedAt   time.Time      `                                      json:"updated_at"`
	DeletedAt   gorm.DeletedAt `gorm:"index"                         json:"-"`

	Source   MediaSource `gorm:"foreignKey:SourceID"   json:"source,omitempty"`
	Author   User        `gorm:"foreignKey:AddedBy"    json:"author,omitempty"`
	Reviewer *User       `gorm:"foreignKey:ReviewedBy" json:"reviewer,omitempty"`
}

func (Publication) TableName() string { return "publications" }

// ───── VerificationLog ─────

type VerificationLog struct {
	ID            uint      `gorm:"primaryKey;autoIncrement" json:"id"`
	PublicationID *uint     `                                json:"publication_id,omitempty"`
	UserID        uuid.UUID `gorm:"type:uuid"                json:"user_id"`
	Action        string    `gorm:"type:varchar(100);not null" json:"action"`
	OldStatus     string    `gorm:"type:varchar(50)"         json:"old_status,omitempty"`
	NewStatus     string    `gorm:"type:varchar(50)"         json:"new_status,omitempty"`
	Comment       string    `                                json:"comment,omitempty"`
	CreatedAt     time.Time `                                json:"created_at"`

	User        User         `gorm:"foreignKey:UserID"        json:"user,omitempty"`
	Publication *Publication `gorm:"foreignKey:PublicationID" json:"publication,omitempty"`
}

func (VerificationLog) TableName() string { return "verification_log" }

// ───── RefreshToken ─────

type RefreshToken struct {
	ID        uuid.UUID `gorm:"type:uuid;primaryKey;default:gen_random_uuid()" json:"id"`
	Token     string    `gorm:"uniqueIndex;not null"                           json:"-"`
	UserID    uuid.UUID `gorm:"type:uuid;not null"                             json:"user_id"`
	ExpiresAt time.Time `gorm:"not null"                                       json:"expires_at"`
	CreatedAt time.Time `                                                       json:"created_at"`

	User User `gorm:"foreignKey:UserID" json:"-"`
}

func (RefreshToken) TableName() string { return "refresh_tokens" }

// ───── Request / Response bodies ─────

type RegisterRequest struct {
	Username string `json:"username" binding:"required,min=3,max=100"`
	Email    string `json:"email"    binding:"required,email"`
	Password string `json:"password" binding:"required,min=8"`
}

type LoginRequest struct {
	Email    string `json:"email"    binding:"required,email"`
	Password string `json:"password" binding:"required"`
}

type CreateSourceRequest struct {
	Name       string  `json:"name"        binding:"required"`
	URL        string  `json:"url"         binding:"required,url"`
	RSSURL     *string `json:"rss_url"`
	TrustLevel string  `json:"trust_level" binding:"required,oneof=trusted neutral suspicious"`
	IsActive   *bool   `json:"is_active"`
}

type CreatePublicationRequest struct {
	Title       string     `json:"title"        binding:"required,min=3"`
	Content     string     `json:"content"      binding:"required"`
	URL         string     `json:"url"          binding:"required,url"`
	SourceID    uint       `json:"source_id"    binding:"required"`
	PublishedAt *time.Time `json:"published_at"`
}

type UpdateStatusRequest struct {
	Status  string `json:"status"  binding:"required,oneof=new in_review verified suspicious debunked"`
	Comment string `json:"comment"`
}

type UpdateUserRequest struct {
	Role     string `json:"role"      binding:"required,oneof=editor verifier admin"`
	IsActive *bool  `json:"is_active" binding:"required"`
}
