// S2. 장보는 사람이 기본 자주 사는 물건 20개를 받는다 (docs/slices.md)
// S3. 물건마다 "빼기" 버튼, 맨 위 입력 칸 + "더하기" 버튼 (D9: 추가·삭제만)
import { Suspense } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { removeFrequentItem } from "./actions";
import AddForm from "./add-form";
import ItemsSkeleton from "./items-skeleton";

export default function ItemsPage() {
  return (
    <main className="page">
      {/* 화면 제목(h1)은 맨 위 헤더에 있어요 (app/page-header.tsx). */}
      {/* 설정으로 돌아가는 링크는 두지 않아요. 하단 탭(설정·점검)이 늘 보여서 같은 일을 해요 (2026-12-16, docs/design.md 화면 패턴 8). */}
      {/* 로그인 정보(쿠키)와 DB는 요청할 때만 알 수 있어서 Suspense로 감싸요 (Cache Components 규칙). */}
      <Suspense fallback={<ItemsSkeleton />}>
        <Items />
      </Suspense>
    </main>
  );
}

async function Items() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // 로그인(S1)은 처음 화면에서 해요.
  if (!user) {
    return (
      <p>
        먼저{" "}
        <Link href="/" className="underline">
          처음 화면
        </Link>
        에서 시작해 주세요.
      </p>
    );
  }

  // 먼저 기본 20개 넣기를 불러요. DB 함수가 "내 물건이 0개일 때만" 넣어요.
  // 1개 이상이면 아무것도 하지 않아서 몇 번 불러도 40개가 되지 않아요.
  // (읽기를 두 번 하면 Next.js가 같은 요청의 첫 결과를 다시 써서 0개로 보여요. 그래서 넣기 → 읽기 한 번 순서예요.)
  const { error: seedError } = await supabase.rpc("seed_default_frequent_items");
  const items = seedError ? null : await loadItems(supabase);

  if (!items) {
    return <p className="msg-error">불러오지 못했어요. 새로고침해 주세요.</p>;
  }

  return (
    <>
      {/* 더하기 칸은 목록 위에 둬요. 20개 아래에 있으면 찾기 힘들었어요 (2026-12-16). 새 물건은 그래도 목록 맨 아래에 붙어요. */}
      <AddForm />
      <div className="flex flex-col gap-2">
        <p className="row-head">
          <span>이름</span>
          <span>
            <span data-testid="item-count">{items.length}</span>개
          </span>
        </p>
        {items.length === 0 ? (
          <p className="panel lead">자주 사는 물건을 더해 주세요</p>
        ) : (
          <ol className="rows">
            {items.map((item, i) => (
              <li key={item.id} className="row py-2">
                <span className="w-6 shrink-0 text-sm text-ink-3">{i + 1}</span>
                <span className="min-w-0 flex-1 break-words">{item.name}</span>
                <form action={removeFrequentItem.bind(null, item.id)}>
                  {/* 빼기: 원 안에 − 아이콘 (2026-12-16). 화면 읽기 프로그램에는 "우유 빼기"로 읽혀요. 누르는 자리는 44px. */}
                  <button
                    type="submit"
                    aria-label={`${item.name} 빼기`}
                    title="빼기"
                    className="-mr-2 grid size-11 place-content-center rounded-full text-ink-3 transition-colors hover:bg-paper-2 hover:text-ink"
                  >
                    <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
                      <circle cx="12" cy="12" r="9" />
                      <path d="M8 12h8" />
                    </svg>
                  </button>
                </form>
              </li>
            ))}
          </ol>
        )}
      </div>
    </>
  );
}

// 내 물건만 넣은 순서대로 읽어요. 다른 사람 물건은 RLS가 막아요.
async function loadItems(supabase: Awaited<ReturnType<typeof createClient>>) {
  const { data, error } = await supabase
    .from("frequent_items")
    .select("id, name")
    .order("created_at")
    .order("id");
  return error ? null : (data as { id: string; name: string }[]);
}
