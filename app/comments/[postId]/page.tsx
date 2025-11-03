import Link from "next/link";
import Image from "next/image";
import CreateComment from "@/components/CreateComment";

export default async function CommentsPage({ params }) {
  const { postId } = params;

  const res = await fetch(
    `https://graph.facebook.com/v19.0/${postId}/comments?fields=from,created_time,comment_count,message,attachments{media_type,media,target,url,subattachments},attachment&access_token=${process.env.ACCESS_TOKEN}`,
    { cache: "no-store" }
  );
  const { data: comments = [] } = await res.json();
  console.log(comments);
  

  return (
    <main className="min-h-screen bg-neutral-900 text-white p-8">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-2xl font-bold mb-6">💬 Komentar Postingan</h1>

        <Link
          href="/"
          className="inline-block mb-6 text-sm text-blue-400 hover:text-blue-300"
        >
          ← Kembali ke daftar post
        </Link>

        {comments.length === 0 ? (
          <p className="text-gray-400">Belum ada komentar.</p>
        ) : (
          <div className="space-y-6">
            {comments.map((c) => (
              <div
                key={c.id}
                className="bg-neutral-800 rounded-xl p-4 border border-neutral-700"
              >
                {/* nama + waktu */}
                <div className="flex items-center justify-between mb-2">
                  <p className="font-semibold text-blue-300">
                    {c.from?.name || "Anonim"}
                  </p>
                  <span className="text-xs text-gray-500">
                    {new Date(c.created_time).toLocaleString()}
                  </span>
                </div>

                {/* isi pesan */}
                {c.message && (
                  <p className="text-gray-200 mb-3 whitespace-pre-line">
                    {c.message}
                  </p>
                )}

                {/* gambar */}
                {c?.attachment?.media?.image?.src && (
                      <div
                        className="relative w-full h-64 rounded-lg overflow-hidden mt-2"
                      >
                        <Image
                          src={c.attachment.media.image.src}
                          alt="Attachment"
                          fill
                          className="object-cover"
                        />
                      </div>
                    )
}
                {/* tombol lihat balasan */}
                {/* {c.comment_count > 0 && ( */}
                  <Link
                    href={`/comments/${postId}/${c.id}`}
                    className="text-sm text-blue-400 hover:text-blue-300 mt-3 inline-block"
                  >
                    💬 Lihat {c.comment_count == 0 ? '' :c.comment_count } balasan
                  </Link>
                {/* )} */}
              </div>
            ))}
          </div>
        )}
         <CreateComment postId={postId} />
      </div>
    </main>
  );
}
