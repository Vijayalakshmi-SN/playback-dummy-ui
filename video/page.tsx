"use client";
import { useEffect, useState } from "react";
import Slider from "rc-slider";
import "rc-slider/assets/index.css";
import dayjs from "dayjs";

export default function VideoPlayer() {
  const [mode, setMode] = useState<"live" | "playback">("live");
  const [deviceId] = useState("device_1");
  const [videos, setVideos] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [sliderValue, setSliderValue] = useState(100); // 0–100 percent timeline
  const [currentTime, setCurrentTime] = useState(dayjs()); // live time

  const liveUrl = "https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8";

  // Fetch playback clips (past 10 min)
const fetchPlayback = async () => {
  setLoading(true);
  const to = dayjs();
  const from = to.subtract(10, "minute");

  try {
    const res = await fetch(
      `http://localhost:5000/api/playback?deviceId=${deviceId}&from=${from.toISOString()}&to=${to.toISOString()}`
    );
    const data = await res.json();
    console.log("🎬 Playback data received:", data); // <---- Add this
    setVideos(data);
  } catch (err) {
    console.error("❌ Error fetching playback:", err);
  } finally {
    setLoading(false);
  }
};



  // Handle timeline drag
  const handleTimelineChange = (value: number | number[]) => {
    const v = Array.isArray(value) ? value[0] ?? 0 : value;
    setSliderValue(v);

    if (v === 100) {
      // pointer at end = LIVE
      setMode("live");
      setCurrentTime(dayjs());
    } else {
      // pointer moved back = PLAYBACK
      setMode("playback");
      const pastTime = dayjs().subtract((100 - v) * 6, "second"); // e.g. 600s (10min) timeline
      setCurrentTime(pastTime);
    }
  };

  // Find which clip corresponds to the current time
  const getCurrentPlaybackClip = () => {
    return videos.find((v) => {
      const start = dayjs(v.start_time);
      const end = dayjs(v.end_time);
      return currentTime.isAfter(start) && currentTime.isBefore(end);
    });
  };

  useEffect(() => {
    fetchPlayback();
  }, []);

  const currentClip = getCurrentPlaybackClip();

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">🎥 Smart Playback Timeline</h1>

      {/* Video Mode */}
      {mode === "live" ? (
        <div>
          <video
            controls
            autoPlay
            muted
            width="100%"
            src={liveUrl}
            className="rounded-lg shadow"
          ></video>
          <p className="text-sm text-gray-500 mt-2">
            📡 Live stream ({deviceId})
          </p>
        </div>
      ) : (
        <div>
          {currentClip ? (
            <video
              controls
              autoPlay
              width="100%"
              src={currentClip.video_url}
              className="rounded-lg shadow"
            ></video>
          ) : (
            <p className="text-gray-500 text-center p-6">
              ⏳ Loading playback for {currentTime.format("HH:mm:ss")}...
            </p>
          )}
        </div>
      )}

      {/* Timeline */}
      <div className="mt-8">
        <h2 className="text-sm mb-2 text-gray-600">
          Timeline ({mode === "live" ? "Live" : "Playback"} Mode)
        </h2>

        <Slider
          value={sliderValue}
          onChange={handleTimelineChange}
          trackStyle={{ backgroundColor: "#2563eb", height: 8 }}
          handleStyle={{
            borderColor: "#2563eb",
            height: 18,
            width: 18,
            marginTop: -5,
            backgroundColor: "#2563eb",
          }}
          railStyle={{ backgroundColor: "#e5e7eb", height: 8 }}
        />

        <div className="flex justify-between text-xs text-gray-500 mt-2">
          <span>{dayjs().subtract(10, "minute").format("HH:mm:ss")}</span>
          <span>← Drag to go back in time →</span>
          <span>Now</span>
        </div>
      </div>
    </div>
  );
}
