import { useRef, useEffect, useState, useCallback } from 'react';

const KILL_VIDEOS = [
  '/assets/kill-1.mp4',
  '/assets/kill-2.mp4',
  '/assets/kill-3.mp4',
  '/assets/kill-4.mp4',
  '/assets/kill-5.mp4',
];

export const KillFeed = ({ trigger }) => {
  const videoRefs = useRef([]);
  const killCountRef = useRef(0);
  const [currentVideo, setCurrentVideo] = useState(null);

  const playVideo = useCallback(() => {
    const videoIndex = killCountRef.current % KILL_VIDEOS.length;
    
    videoRefs.current.forEach((video, index) => {
      if (video) {
        video.pause();
        video.style.display = 'none';
      }
    });
    
    const video = videoRefs.current[videoIndex];
    if (video) {
      video.currentTime = 0;
      video.style.display = 'block';
      video.play().then(() => {
        setCurrentVideo(videoIndex);
      }).catch(err => {
        console.log('Video play failed:', err);
      });
    }
    
    killCountRef.current += 1;
  }, []);

  useEffect(() => {
    if (trigger > 0) {
      playVideo();
    }

    return () => {
      videoRefs.current.forEach((video) => {
        if (video) {
          video.pause();
        }
      });
    };
  }, [trigger, playVideo]);

  const handleEnded = useCallback((videoIndex) => {
    const video = videoRefs.current[videoIndex];
    if (video) {
      video.pause();
      video.currentTime = 0;
      video.style.display = 'none';
    }
    setCurrentVideo(null);
  }, []);

  return (
    <div 
      className="fixed pointer-events-none z-50"
      style={{
        left: '50%',
        bottom: '25%',
        transform: 'translateX(-50%)',
        width: '100px',
        height: 'auto',
      }}
    >
      {KILL_VIDEOS.map((src, index) => (
        <video
          key={index}
          ref={(el) => { videoRefs.current[index] = el; }}
          src={src}
          onEnded={() => handleEnded(index)}
          style={{
            width: '100%',
            height: 'auto',
            display: 'none',
          }}
          preload="auto"
          muted={false}
          playsInline
        />
      ))}
    </div>
  );
};
