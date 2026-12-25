package game

import (
	"strings"
	"unicode"
	"unicode/utf8"
)

// cleanText trims what a player typed and checks that others can read it.
func cleanText(text string, longest int) (string, error) {
	text = strings.TrimSpace(text)
	if length := utf8.RuneCountInString(text); length == 0 || length > longest {
		return "", Error{Code: CodeTextLength, Limit: longest}
	}
	if !utf8.ValidString(text) || strings.ContainsFunc(text, unicode.IsControl) {
		return "", ErrTextUnsupported
	}
	return text, nil
}
