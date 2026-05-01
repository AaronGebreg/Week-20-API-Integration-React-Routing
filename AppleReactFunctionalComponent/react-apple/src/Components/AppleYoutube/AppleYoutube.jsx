import React, { useState, useEffect } from "react";
import "./AppleYoutube.css";

const YouTube = () => {
  const [videos, setVideos] = useState([]);

  const apiKey = import.meta.env.VITE_YOUTUBE_API_KEY;
  const channelId = "UCE_M8A5yxnLfW0KghEeajjw";

  useEffect(() => {
    fetch(
      `https://www.googleapis.com/youtube/v3/search?part=snippet&channelId=${channelId}&maxResults=9&order=date&type=video&key=${apiKey}`,
    )
      .then((response) => response.json())
      .then((data) => {
        if (data.items) {
          setVideos(data.items);
        }
      })
      .catch((error) => console.error("Error fetching YouTube videos:", error));
  }, [apiKey]);

  return (
    <section className="youtube-videos-wrapper">
      <div className="container">
        <div className="title-wrapper">
          <h2>Latest from Apple</h2>
        </div>

        <div className="youtube-container">
          {videos
            .filter((video) => video.id.videoId) // prevent crashes
            .map((video) => (
              <div key={video.id.videoId} className="single-video">
                <a
                  href={`https://www.youtube.com/watch?v=${video.id.videoId}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  <div className="video-thumbnail">
                    <img
                      src={video.snippet.thumbnails.high.url}
                      alt={video.snippet.title}
                    />
                  </div>

                  <div className="video-info">
                    <h3>{video.snippet.title}</h3>
                    <p className="video-description">
                      {video.snippet.description.substring(0, 100)}...
                    </p>
                  </div>
                </a>
              </div>
            ))}
        </div>
      </div>
    </section>
  );
};

export default YouTube;
