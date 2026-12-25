package server

import (
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"testing"
)

func get(t *testing.T, handler http.Handler, path string) *httptest.ResponseRecorder {
	t.Helper()
	recorder := httptest.NewRecorder()
	handler.ServeHTTP(recorder, httptest.NewRequest(http.MethodGet, path, nil))
	return recorder
}

func webHandler(t *testing.T, webDir string) http.Handler {
	t.Helper()
	app := New(webDir)
	t.Cleanup(app.Close)
	return app.Handler()
}

func builtWebDir(t *testing.T) string {
	t.Helper()
	dir := t.TempDir()
	if err := os.Mkdir(filepath.Join(dir, "assets"), 0o700); err != nil {
		t.Fatal(err)
	}
	for name, content := range map[string]string{
		"index.html": "<main>app</main>",
		"app.js":     "start()",
	} {
		if err := os.WriteFile(filepath.Join(dir, name), []byte(content), 0o600); err != nil {
			t.Fatal(err)
		}
	}
	return dir
}

func TestHandlerServesHealthAndBuiltFiles(t *testing.T) {
	handler := webHandler(t, builtWebDir(t))
	for _, tc := range []struct {
		path       string
		wantStatus int
		wantBody   string
	}{
		{path: "/healthz", wantStatus: http.StatusOK, wantBody: `{"ok":true}`},
		{path: "/", wantStatus: http.StatusOK, wantBody: "<main>app</main>"},
		{path: "/app.js", wantStatus: http.StatusOK, wantBody: "start()"},
		{path: "/assets/", wantStatus: http.StatusNotFound, wantBody: "404 page not found\n"},
		{path: "/missing.js", wantStatus: http.StatusNotFound, wantBody: "404 page not found\n"},
	} {
		t.Run(tc.path, func(t *testing.T) {
			got := get(t, handler, tc.path)
			if got.Code != tc.wantStatus {
				t.Errorf("GET %s status = %d, want %d", tc.path, got.Code, tc.wantStatus)
			}
			if body := got.Body.String(); body != tc.wantBody {
				t.Errorf("GET %s body = %q, want %q", tc.path, body, tc.wantBody)
			}
		})
	}
}

func TestIndexIsRevalidatedAfterADeploy(t *testing.T) {
	got := get(t, webHandler(t, builtWebDir(t)), "/")
	for name, want := range map[string]string{
		"Cache-Control":          "no-cache",
		"X-Content-Type-Options": "nosniff",
		"Referrer-Policy":        "same-origin",
	} {
		if value := got.Header().Get(name); value != want {
			t.Errorf("GET / header %s = %q, want %q", name, value, want)
		}
	}
}

func TestMissingFrontendBuildIsReported(t *testing.T) {
	got := get(t, webHandler(t, t.TempDir()), "/")
	if got.Code != http.StatusServiceUnavailable {
		t.Errorf("GET / without a build status = %d, want %d", got.Code, http.StatusServiceUnavailable)
	}
}
