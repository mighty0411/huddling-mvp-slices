// 불러오기에 실패했을 때 (2026-12-21 모든 화면 통일): 빨간 글자 한 줄 + [다시 불러오기] 보조 버튼.
// 버튼은 지금 화면을 처음부터 다시 불러와요 (a 태그라 브라우저가 새로 불러요).
export default function LoadError({ href }: { href: string }) {
  return (
    <div className="flex flex-col gap-5">
      <p role="alert" className="msg-error">
        불러오지 못했어요.
      </p>
      <a href={href} className="btn-secondary">
        다시 불러오기
      </a>
    </div>
  );
}
