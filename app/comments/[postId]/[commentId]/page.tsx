import Link from "next/link";
import Image from "next/image";
import CreateReplyComment from "@/components/CreateReplyComment";

export default async function RepliesPage({ params }) {
  const { postId, commentId } = params;

  // Ambil semua balasan komentar
  const res = await fetch(
    `https://graph.facebook.com/v19.0/${commentId}/comments?fields=id,from,message,created_time&access_token=${process.env.ACCESS_TOKEN}`,
    { cache: "no-store" }
  );
  const { data: replies = [] } = await res.json();

  // Untuk setiap reply, ambil attachment-nya (jika ada)
  const repliesWithAttachments = await Promise.all(
    replies.map(async (r) => {
      const attRes = await fetch(
        `https://graph.facebook.com/v19.0/${r.id}?fields=attachment&access_token=${process.env.ACCESS_TOKEN}`
      );
      const attData = await attRes.json();
      return { ...r, attachment: attData.attachment };
    })
  );

  return (
    <main className="min-h-screen bg-neutral-900 text-white p-8">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-2xl font-bold mb-6">↪️ Balasan Komentar</h1>

        <Link
          href={`/comments/${postId}`}
          className="inline-block mb-6 text-sm text-blue-400 hover:text-blue-300"
        >
          ← Kembali ke komentar utama
        </Link>

        {repliesWithAttachments.length === 0 ? (
          <p className="text-gray-400">Belum ada balasan.</p>
        ) : (
          <div className="space-y-6">
            {repliesWithAttachments.map((r) => (
              <div
                key={r.id}
                className="bg-neutral-800 rounded-xl p-4 border border-neutral-700"
              >
                <div className="flex items-center justify-between mb-2">
                  <p className="font-semibold text-green-300">
                    {r.from?.name || "Anonim"}
                  </p>
                  <span className="text-xs text-gray-500">
                    {new Date(r.created_time).toLocaleString()}
                  </span>
                </div>

                {r.message && (
                  <p className="text-gray-200 mb-3 whitespace-pre-line">
                    {r.message}
                  </p>
                )}

                {/* tampilkan gambar kalau ada */}
                {r.attachment?.media?.image?.src && (
                  <div className="relative w-full h-64 rounded-lg overflow-hidden mt-2">
                    <Image
                      src={r.attachment.media.image.src}
                      alt="Attachment"
                      fill
                      className="object-cover"
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
        <CreateReplyComment commentId={commentId} />
      </div>
    </main>
  );
}
