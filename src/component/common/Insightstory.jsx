import React, { useRef, useState } from "react";
import "../../assets/css/insight.css";

import video1 from "../../assets/image/video1.mp4";
import video2 from "../../assets/image/video2.mp4";
import video3 from "../../assets/image/video2.mp4"; // duplicate of video2
import video4 from "../../assets/image/video1.mp4"; // duplicate of video1

const InsightStory = () => {
  // Array of video sources (renamed for clarity)
  const videos = [video1, video2, video3, video4];

  // Create an array to hold refs for all video elements (original + duplicate copies)
  const videoRefs = useRef([]);

  // State to track which video is currently playing (by index)
  const [playingIndex, setPlayingIndex] = useState(null);

  // Function to handle play/pause when a card is clicked
  const handleCardClick = (index) => {
    const video = videoRefs.current[index];
    if (!video) return;

    if (video.paused) {
      // Pause any other playing video
      if (playingIndex !== null && playingIndex !== index) {
        const prevVideo = videoRefs.current[playingIndex];
        if (prevVideo) {
          prevVideo.pause();
        }
      }
      video.play();
      setPlayingIndex(index);
    } else {
      video.pause();
      setPlayingIndex(null);
    }
  };

  return (
    <section className="insight-section">
      <h2 className="insight-title">
        OUR INSIGHT STORY : <span>UPASANA A2 FARM</span>
      </h2>

      <p className="insight-description">
        UPasana A2 Farm ek vichaar hai — shuddhta, parampara aur bharose ka.
        Hamari kahani shuru hoti hai desi kheton aur gaushala se,
        jahan prakriti ke saath milkar kaam kiya jaata hai.
      </p>

      <div className="insight-gallery-container">
        <div className="insight-gallery">
          {/* First set of videos */}
          {videos.map((src, index) => (
            <div
              className="gallery-card"
              key={`first-${index}`}
              onClick={() => handleCardClick(index)}
            >
              <video
                ref={(el) => (videoRefs.current[index] = el)}
                src={src}
                loop
                muted // optional: helps with autoplay policies, remove if not needed
                playsInline
              />
              {/* Play button overlay (visible only when video is paused) */}
              {(!playingIndex || playingIndex !== index || videoRefs.current[index]?.paused) && (
                <div className="play-button"></div>
              )}
            </div>
          ))}

          {/* Duplicate videos for seamless looping effect */}
          {videos.map((src, index) => {
            const dupIndex = index + videos.length; // unique index for duplicate set
            return (
              <div
                className="gallery-card"
                key={`dup-${index}`}
                onClick={() => handleCardClick(dupIndex)}
              >
                <video
                  ref={(el) => (videoRefs.current[dupIndex] = el)}
                  src={src}
                  loop
                  muted
                  playsInline
                />
                {(!playingIndex || playingIndex !== dupIndex || videoRefs.current[dupIndex]?.paused) && (
                  <div className="play-button"></div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default InsightStory;