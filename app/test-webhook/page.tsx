"use client";
import { useEffect, useState } from "react";
import io from "socket.io-client";

const socket = io("https://ffd4fe645c7d.ngrok-free.app/", {
  transports: ["websocket"],
  withCredentials: false,
});

export default function CommentsRealtime() {
  const [comments, setComments] = useState([]);
  const [message, setMessage] = useState("");
  const [username, setUsername] = useState("");

  useEffect(() => {

   fetch("https://ffd4fe645c7d.ngrok-free.app/", {
  headers: {
    "ngrok-skip-browser-warning": "true", // 👈 ini penting!
  },
})
  .then((res) => res.json())
  .then((data) => setComments(data))
  .catch((err) => console.error("❌ Fetch error:", err));

    socket.on("new_comment", (newComment) => {
      console.log("🆕 Komentar baru:", newComment);
      setComments((prev) => [newComment, ...prev]);
    });

    return () => socket.off("new_comment");
  }, []);

  // 🧠 Kirim komentar baru
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!message) return;

    await fetch("https://ffd4fe645c7d.ngrok-free.app/comments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, message }),
    });

    setMessage("");
  };

  return (
    <div className="p-8 text-white bg-neutral-900 min-h-screen">
      <h1 className="text-2xl mb-4">💬 Komentar (Realtime)</h1>

      <form onSubmit={handleSubmit} className="mb-6 space-y-3">
        <input
          className="p-2 rounded bg-neutral-800 border border-neutral-700 w-full"
          placeholder="Nama (opsional)"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />
        <input
          className="p-2 rounded bg-neutral-800 border border-neutral-700 w-full"
          placeholder="Tulis komentar..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />
        <button
          type="submit"
          className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded"
        >
          Kirim
        </button>
      </form>

      {comments.map((c) => (
        <div
          key={c.id}
          className="bg-neutral-800 p-3 rounded-lg border border-neutral-700 mb-3"
        >
          <p className="text-blue-300 font-semibold">{c.username}</p>
          <p>{c.message}</p>
        </div>
      ))}
    </div>
  );
}
