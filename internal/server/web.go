package server

import (
	"net/http"
	"os"
	"path/filepath"
	"strings"
)

func (s *Server) serveWeb(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("X-Content-Type-Options", "nosniff")
	w.Header().Set("Referrer-Policy", "same-origin")
	if _, err := os.Stat(filepath.Join(s.webDir, "index.html")); err != nil {
		http.Error(w, "The web app is not built. Run npm run build.", http.StatusServiceUnavailable)
		return
	}
	if r.URL.Path != "/" && strings.HasSuffix(r.URL.Path, "/") {
		http.NotFound(w, r)
		return
	}
	if r.URL.Path == "/" {
		w.Header().Set("Cache-Control", "no-cache")
	}
	http.FileServer(http.Dir(s.webDir)).ServeHTTP(w, r)
}
