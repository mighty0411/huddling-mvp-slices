// S7. 가족이 링크를 열고 필요한 물건을 더한다 (docs/slices.md)
// 로그인 없이 열려요. 이름·전화번호·주소는 묻지 않아요 (지킬 것 3).
// 링크가 열렸는지(열림 / 닫힘 / 없음)만 확인하고, 목록 내용은 보여 주지 않아요 (D3).
import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import FamilyForm from "./family-form";

export default function FamilyPage({ params }: PageProps<"/f/[token]">) {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-4 p-6">
      {/* 주소의 링크 코드와 DB는 요청할 때만 알 수 있어서 Suspense로 감싸요 (Cache Components 규칙). */}
      <Suspense fallback={<p className="text-gray-500">불러오는 중…</p>}>
        <Family params={params} />
      </Suspense>
    </main>
  );
}

async function Family({ params }: { params: PageProps<"/f/[token]">["params"] }) {
  const { token } = await params;
  const supabase = await createClient();
  const { data: status, error } = await supabase.rpc("family_link_status", { token });

  if (error) {
    return <p className="text-red-600">불러오지 못했어요. 새로고침해 주세요.</p>;
  }
  if (status === "missing") {
    return <p>링크를 다시 확인해 주세요</p>;
  }
  if (status !== "open") {
    return <p>이번 장보기는 끝났어요</p>;
  }

  return (
    <>
      <h1 className="text-2xl font-semibold">뭐 사 올까요?</h1>
      <p className="text-gray-600">필요한 물건 이름을 적어 주세요.</p>
      <FamilyForm token={token} />
    </>
  );
}
