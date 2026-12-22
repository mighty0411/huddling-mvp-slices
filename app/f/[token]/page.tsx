// S7. 가족이 링크를 열고 필요한 물건을 더한다 (docs/slices.md)
// 로그인 없이 열려요. 이름·전화번호·주소는 묻지 않아요 (지킬 것 3).
// 링크가 열렸는지(열림 / 닫힘 / 없음)만 확인하고, 목록 내용은 보여 주지 않아요 (D3).
import { Suspense } from "react";
import LoadError from "@/app/load-error";
import { createClient } from "@/lib/supabase/server";
import FamilyForm from "./family-form";
import FamilySkeleton from "./family-skeleton";
import EmptyCard from "@/app/list/empty-card";

export default function FamilyPage({ params }: PageProps<"/f/[token]">) {
  return (
    <main className="page">
      {/* 주소의 링크 코드와 DB는 요청할 때만 알 수 있어서 Suspense로 감싸요 (Cache Components 규칙). */}
      <Suspense fallback={<FamilySkeleton />}>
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
    return <LoadError href={`/f/${token}`} />;
  }
  if (status === "missing") {
    return (
      // 2026-12-21: 장보기 목록의 그림 카드와 같은 모양 (가족은 다음에 할 일이 없어서 버튼 없음)
      <EmptyCard art="memo" title="링크를 다시 확인해 주세요" desc="받은 메시지의 링크를 그대로 눌러 주세요." />
    );
  }
  if (status !== "open") {
    return (
      <EmptyCard art="bag" title="이번 장보기는 끝났어요" desc="다음 장보기 때 새 링크를 받으면 다시 넣을 수 있어요." />
    );
  }

  return (
    <>
      <div className="page-head">
        <h1 className="page-title">뭐 사 올까요?</h1>
        <p className="lead">필요한 물건 이름을 적어 주세요.</p>
      </div>
      <FamilyForm token={token} />
    </>
  );
}
