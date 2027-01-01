let apiPromise = null;

/** Loads the YouTube IFrame API once; rejects if it is blocked (common on school networks). */
export function loadYouTubeApi() {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (!apiPromise) {
    apiPromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      const fail = () => {
        apiPromise = null;
        script.remove();
        reject(new Error("YouTube could not be loaded"));
      };
      const timer = setTimeout(fail, 12000);
      window.onYouTubeIframeAPIReady = () => {
        clearTimeout(timer);
        resolve(window.YT);
      };
      script.src = "https://www.youtube.com/iframe_api";
      script.async = true;
      script.onerror = () => {
        clearTimeout(timer);
        fail();
      };
      document.head.appendChild(script);
    });
  }
  return apiPromise;
}

export function youTubeEmbedUrl(videoId) {
  const params = new URLSearchParams({
    enablejsapi: "1",
    origin: window.location.origin,
    controls: "0",
    disablekb: "1",
    fs: "0",
    iv_load_policy: "3",
    playsinline: "1",
    rel: "0",
  });
  return `https://www.youtube-nocookie.com/embed/${videoId}?${params}`;
}
