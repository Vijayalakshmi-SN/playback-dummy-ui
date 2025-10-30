"use client";
import { useState } from "react";

type PlaybackVideo = {
  id: string;
  device_id: string;
  video_url: string;
  start_time: string;
  end_time: string;
  anomaly_detected: boolean;
};

export default function PlaybackPage() {
  const [deviceId, setDeviceId] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [videos, setVideos] = useState<PlaybackVideo[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchPlayback = async () => {
    setLoading(true);
    try {
      const res = await fetch(
        `http://localhost:5000/api/playback?deviceId=${deviceId}&from=${from}&to=${to}`
      );
      const data: PlaybackVideo[] = await res.json();
      setVideos(data);
    } catch (error) {
      console.error("Error fetching playback:", error);
    } finally {
      setLoading(false);
    }
  }; // ✅ <-- this closing bracket was missing!

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">🎥 Playback Viewer</h1>

      <div className="flex flex-wrap gap-2 mb-6">
        <input
          type="text"
          placeholder="Device ID (e.g. device_1)"
          value={deviceId}
          onChange={(e) => setDeviceId(e.target.value)}
          className="border p-2 rounded"
        />
        <input
          type="datetime-local"
          value={from}
          onChange={(e) => setFrom(e.target.value)}
          className="border p-2 rounded"
        />
        <input
          type="datetime-local"
          value={to}
          onChange={(e) => setTo(e.target.value)}
          className="border p-2 rounded"
        />
        <button
          onClick={fetchPlayback}
          className="bg-blue-600 text-white px-4 py-2 rounded"
        >
          {loading ? "Loading..." : "Fetch Videos"}
        </button>
      </div>

      {videos.length === 0 ? (
        <p className="text-gray-500">No videos found.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {videos.map((v) => (
            <div
              key={v.id}
              className="border rounded-lg p-4 shadow hover:shadow-lg transition"
            >
              <video controls width="100%" src={v.video_url}></video>
              <p className="mt-2 text-sm text-gray-600">
                Device: <strong>{v.device_id}</strong>
              </p>
              <p className="text-sm text-gray-600">
                Time: {new Date(v.start_time).toLocaleString()} -{" "}
                {new Date(v.end_time).toLocaleString()}
              </p>
              {v.anomaly_detected ? (
                <p className="text-red-500 font-semibold mt-1">
                  ⚠️ Anomaly detected
                </p>
              ) : (
                <p className="text-green-600 font-semibold mt-1">✅ Normal</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
