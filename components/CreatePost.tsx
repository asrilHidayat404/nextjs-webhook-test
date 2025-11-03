"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export const CreatePost = () => {
  const [message, setMessage] = useState("");
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter()

  const PAGE_ID = process.env.NEXT_PUBLIC_PAGE_ID;
  const ACCESS_TOKEN = process.env.NEXT_PUBLIC_ACCESS_TOKEN;

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);

    try {
      if (!message && !image) {
        alert("Tulis pesan atau pilih gambar dulu!");
        setLoading(false);
        return;
      }

      // Kalau upload dengan gambar
      if (image) {
        const formData = new FormData();
        formData.append("message", message);
        formData.append("access_token", ACCESS_TOKEN);
        formData.append("source", image);

        const uploadRes = await fetch(
          `https://graph.facebook.com/v19.0/${PAGE_ID}/photos`,
          { method: "POST", body: formData }
        );
        const uploadData = await uploadRes.json();

        if (uploadData.id) {
          alert("✅ Postingan dengan gambar berhasil diunggah!");
          router.refresh()
        } else {
          console.error(uploadData);
          alert("❌ Gagal mengunggah postingan dengan gambar.");
        }
      } else {
        // Kalau hanya teks saja
        const res = await fetch(
          `https://graph.facebook.com/v19.0/${PAGE_ID}/feed`,
          {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            body: new URLSearchParams({
              message,
              access_token: ACCESS_TOKEN,
            }),
          }
        );
        const data = await res.json();

        if (data.id) {
          alert("✅ Postingan teks berhasil diunggah!");
        } else {
          console.error(data);
          alert("❌ Gagal mengunggah postingan teks.");
        }
      }
    } catch (err) {
      console.error(err);
      alert("Terjadi kesalahan saat mengunggah postingan.");
    }

    setLoading(false);
    setMessage("");
    setImage(null);
  }

  return (
    <div className="bg-neutral-800 p-6 rounded-2xl shadow-lg max-w-lg mx-auto">
      <h2 className="text-xl font-semibold mb-4">📤 Upload Post ke Facebook</h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tulis pesan..."
          className="w-full p-3 rounded-lg bg-neutral-900 text-white"
        />

        <input
          type="file"
          accept="image/*"
          onChange={(e) => setImage(e.target.files[0])}
          className="block w-full text-sm text-gray-400"
        />

        <button
          type="submit"
          disabled={loading}
          className="bg-blue-600 hover:bg-blue-500 px-4 py-2 rounded text-white font-medium"
        >
          {loading ? "Mengunggah..." : "Kirim Postingan"}
        </button>
      </form>
    </div>
  );
};
