"use client";
import { useState } from "react";


export default function CreateComment({ postId }: { postId: string }) {
  const [message, setMessage] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      let attachmentId = null;

      // 1️⃣ Upload gambar dulu ke PAGE (bukan ke post)
      if (image) {
        const formData = new FormData();
        formData.append("source", image);
        formData.append("published", "false");
        formData.append("access_token", process.env.NEXT_PUBLIC_ACCESS_TOKEN!);

        const uploadRes = await fetch(
          `https://graph.facebook.com/v19.0/${process.env.NEXT_PUBLIC_PAGE_ID}/photos`,
          { method: "POST", body: formData }
        );

        const uploadData = await uploadRes.json();
        if (uploadData.id) {
          attachmentId = uploadData.id;
        } else {
          console.error("Upload gagal:", uploadData);
          alert("Upload gagal: " + uploadData.error?.message);
          setLoading(false);
          return;
        }
      }

      // 2️⃣ Buat komentar ke POST_ID dengan attachment_id
      const commentBody = new URLSearchParams();
      commentBody.append("message", message);
      if (attachmentId) commentBody.append("attachment_id", attachmentId);
      commentBody.append("access_token", process.env.NEXT_PUBLIC_ACCESS_TOKEN!);

      const commentRes = await fetch(
        `https://graph.facebook.com/v19.0/${postId}/comments`,
        { method: "POST", body: commentBody }
      );

      const result = await commentRes.json();
      console.log("Comment result:", result);

      if (result.error) {
        alert("Gagal kirim komentar: " + result.error.message);
      } else {
        alert("Komentar berhasil dikirim!");
        setMessage("");
        setImage(null);
      }
    } catch (err) {
      console.error(err);
      alert("Terjadi kesalahan saat upload.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-neutral-800 p-4 rounded-xl space-y-3">
      <textarea
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        className="w-full bg-neutral-700 p-2 rounded text-white"
        placeholder="Tulis komentar..."
      />

      <input
        type="file"
        accept="image/*"
        onChange={(e) => setImage(e.target.files?.[0] || null)}
        className="text-gray-300"
      />

      <button
        type="submit"
        disabled={loading}
        className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded"
      >
        {loading ? "Mengirim..." : "Kirim Komentar"}
      </button>
    </form>
  );
}
