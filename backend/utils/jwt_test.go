package utils

import (
	"os"
	"testing"
)

func TestGenerateAndParseAccessToken(t *testing.T) {
	os.Setenv("JWT_SECRET", "test-secret-key-for-unit-tests")

	token, err := GenerateAccessToken("user-123", "admin")
	if err != nil {
		t.Fatalf("expected no error, got %v", err)
	}
	if token == "" {
		t.Fatal("expected non-empty token")
	}

	claims, err := ParseToken(token)
	if err != nil {
		t.Fatalf("failed to parse valid token: %v", err)
	}
	if claims.UserID != "user-123" || claims.Role != "admin" {
		t.Fatalf("unexpected claims: %+v", claims)
	}
}

func TestParseInvalidToken(t *testing.T) {
	os.Setenv("JWT_SECRET", "test-secret-key-for-unit-tests")

	if _, err := ParseToken("invalid.token.value"); err == nil {
		t.Fatal("expected error for invalid token, got nil")
	}
}
