import { CreatePost } from "@/components/CreatePost";
import Image from "next/image";
import Link from "next/link";

export default async function Home() {
  // ambil data dari Graph API
  const res = await fetch(
    `https://graph.facebook.com/v19.0/me/posts?fields=message,created_time,attachments{media_type,media,url}&access_token=${process.env.ACCESS_TOKEN}`,
    { cache: "no-store" } // agar tidak di-cache
  );
  const { data } = await res.json();

  console.log({data});
  
  return (
    <main className="min-h-screen bg-neutral-900 text-white p-8">
      <h1 className="text-3xl font-bold mb-8 text-center">📘 Facebook Posts</h1>

      <div className="max-w-3xl mx-auto space-y-8">
        {data?.map((post) => (
          <div
            key={post.id}
            className="bg-neutral-800 rounded-2xl shadow-lg overflow-hidden p-6"
          >
            <div className="text-sm text-gray-400 mb-2">
              {new Date(post.created_time).toLocaleString()}
            </div>

            {post.message && (
              <p className="text-lg font-medium mb-4 whitespace-pre-line">
                {post.message}
              </p>
            )}

            {/* tampilkan gambar jika ada */}
            {post.attachments?.data?.map(
              (att, i) =>
                att.media?.image?.src && (
                  <div
                    key={i}
                    className="relative w-full h-80 mb-4 rounded-xl overflow-hidden"
                  >
                    <Image
                      src={att.media.image.src}
                      alt="Facebook post image"
                      fill
                      className="object-cover"
                    />
                  </div>
                )
            )}

            <div className="flex items-center gap-4">
              <a
                href={`https://facebook.com/${post.id}`}
                target="_blank"
                className="text-blue-400 hover:text-blue-300 text-sm"
              >
                🔗 Lihat di Facebook
              </a>

              <Link
                href={`/comments/${post.id}`}
                className="text-sm text-green-400 hover:text-green-300"
              >
                💬 Lihat komentar
              </Link>
            </div>
          </div>
        ))}

        <CreatePost />
      </div>
    </main>
  );
}
