"use client";

import { useState } from "react";

interface CreateReplyCommentProps {
  commentId: string;
}

export default function CreateReplyComment({ commentId }: CreateReplyCommentProps) {
  const [message, setMessage] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      let attachment_id: string | undefined;

      // 1️⃣ Jika ada gambar, upload dulu ke /photos (published=false)
      if (imageFile) {
        const uploadForm = new FormData();
        uploadForm.append("source", imageFile);
        uploadForm.append("published", "false");
        uploadForm.append("access_token", process.env.NEXT_PUBLIC_ACCESS_TOKEN!);

        const uploadRes = await fetch(
          `https://graph.facebook.com/v19.0/${process.env.NEXT_PUBLIC_PAGE_ID}/photos`,
          {
            method: "POST",
            body: uploadForm,
          }
        );
        const uploadData = await uploadRes.json();
        console.log("Upload Gambar:", uploadData);

        if (uploadData.error) {
          throw new Error(uploadData.error.message);
        }
        attachment_id = uploadData.id;
      }

      // 2️⃣ Kirim komentar balasan (dengan atau tanpa gambar)
      const commentForm = new FormData();
      commentForm.append("message", message);
      commentForm.append("access_token", process.env.NEXT_PUBLIC_ACCESS_TOKEN!);
      if (attachment_id) commentForm.append("attachment_id", attachment_id);

      const res = await fetch(
        `https://graph.facebook.com/v19.0/${commentId}/comments`,
        {
          method: "POST",
          body: commentForm,
        }
      );

      const data = await res.json();
      console.log("Reply Response:", data);

      if (data.error) throw new Error(data.error.message);

      alert("✅ Balasan berhasil dikirim!");
      setMessage("");
      setImageFile(null);
    } catch (err: any) {
      console.error("Gagal mengirim balasan:", err);
      alert("❌ Gagal mengirim balasan: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-6 bg-neutral-800 p-4 rounded-xl border border-neutral-700 space-y-3"
    >
      <h3 className="text-lg font-semibold mb-2 text-green-300">
        ✏️ Balas Komentar
      </h3>

      {/* textarea message */}
      <textarea
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder="Tulis balasan..."
        className="w-full p-2 rounded-lg bg-neutral-900 text-white border border-neutral-600 focus:outline-none"
        rows={3}
        required
      />

      {/* file upload */}
      <input
        type="file"
        accept="image/*"
        onChange={(e) => setImageFile(e.target.files?.[0] || null)}
        className="w-full text-sm text-gray-300"
      />

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-blue-600 hover:bg-blue-500 text-white py-2 rounded-lg"
      >
        {loading ? "Mengirim..." : "Kirim Balasan"}
      </button>
    </form>
  );
}
