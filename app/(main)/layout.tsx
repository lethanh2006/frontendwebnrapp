"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAppData } from "@/context/AppContext";
import Loading from "@/components/Loading";

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { isAuth, loading } = useAppData();

  if (loading) return <Loading />;
  if (!isAuth) {
    router.push("/login");
    return null;
  }

  return (
    <div className="min-h-screen flex flex-col bg-white text-black">
      {/* Thanh điều hướng trên cùng */}
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-gray-200">
        <nav className="flex items-center gap-1 px-4 py-3">
          <Link
            href="/chat"
            className={`px-5 py-2.5 rounded-lg font-medium transition-colors ${
              pathname === "/chat"
                ? "bg-blue-600 text-white"
                : "text-gray-600 hover:bg-gray-100 hover:text-black"
            }`}
          >
            Chat
          </Link>
          <Link
            href="/todolist"
            className={`px-5 py-2.5 rounded-lg font-medium transition-colors ${
              pathname === "/todolist"
                ? "bg-blue-600 text-white"
                : "text-gray-600 hover:bg-gray-100 hover:text-black"
            }`}
          >
            TodoList
          </Link>
        </nav>
      </header>

      {/* Nội dung trang */}
      <main className="flex-1">{children}</main>
    </div>
  );
}
