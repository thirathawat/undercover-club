package game

import (
	"crypto/rand"
	"crypto/sha256"
	"crypto/subtle"
	"time"
)

const (
	pinLength        = 6
	pinSaltSize      = 16
	pinFailureLimit  = 5
	pinFailureWindow = time.Minute
)

// credential lets a player return to their seat, by token or by PIN.
type credential struct {
	token       string
	salt        [pinSaltSize]byte
	hash        [sha256.Size]byte
	failures    int
	windowStart time.Time
}

func newCredential(pin string) (*credential, error) {
	if !validPIN(pin) {
		return nil, ErrPINFormat
	}
	c := &credential{token: rand.Text()}
	_, _ = rand.Read(c.salt[:]) // documented never to fail
	c.hash = c.hashPIN(pin)
	return c, nil
}

func validPIN(pin string) bool {
	if len(pin) != pinLength {
		return false
	}
	for _, digit := range []byte(pin) {
		if digit < '0' || digit > '9' {
			return false
		}
	}
	return true
}

// recover replaces the token when the PIN matches and counts a failure otherwise.
func (c *credential) recover(pin string, now time.Time) error {
	if now.Sub(c.windowStart) >= pinFailureWindow {
		c.failures = 0
	}
	if c.failures >= pinFailureLimit {
		return ErrRecoveryPaused
	}
	hash := c.hashPIN(pin)
	if subtle.ConstantTimeCompare(hash[:], c.hash[:]) != 1 {
		if c.failures == 0 {
			c.windowStart = now
		}
		c.failures++
		return ErrRecoveryRejected
	}
	c.failures = 0
	c.token = rand.Text()
	return nil
}

func (c *credential) hashPIN(pin string) [sha256.Size]byte {
	return sha256.Sum256(append(c.salt[:], pin...))
}
