/**
 * 2027-01-01：draw 首页的非英文 locale 正文过薄（zh/zh-TW 首页审计仅 20 词）。
 * 英文首页有一段完整 SEO 说明，其余 15 个语言没有对应译文，于是每个 locale 只多了
 * 标题+一句描述。这里给 15 个 locale 各补一段本地化的产品说明（服务端渲染），
 * 与英文长文分工：en 走原有长文，其余走本组件。
 */
type Intro = { h: string; p: string };

const INTROS: Record<string, Intro> = {
  zh: {
    h: "Craftisle Draw 是什么？",
    p: "Craftisle Draw 是一款免费的在线白板，可以在浏览器里画流程图、示意图和随手草图。矩形、箭头、文字和手绘笔迹都能导出为 PNG 或 SVG，画板也可以通过链接分享，其他人无需账号即可查看；只有保存并重新打开画板时才需要登录。",
  },
  "zh-TW": {
    h: "Craftisle Draw 是什麼？",
    p: "Craftisle Draw 是一款免費的線上白板，可以在瀏覽器裡畫流程圖、示意圖和隨手草圖。矩形、箭頭、文字與手繪筆跡都能匯出為 PNG 或 SVG，畫板也可以透過連結分享，其他人不必註冊帳號就能查看；只有要儲存並重新開啟畫板時才需要登入。",
  },
  ja: {
    h: "Craftisle Draw とは",
    p: "Craftisle Draw は、ブラウザ上でフローチャートや図、簡単なスケッチを描ける無料のオンラインホワイトボードです。図形・矢印・テキスト・手書きの線は PNG や SVG として書き出せ、ボードはリンクで共有できるので相手はアカウントなしで閲覧できます。保存して開き直すときだけログインが必要です。",
  },
  es: {
    h: "¿Qué es Craftisle Draw?",
    p: "Craftisle Draw es una pizarra online gratuita para dibujar diagramas de flujo, esquemas y bocetos en el navegador. Las formas, flechas, texto y trazos a mano alzada se exportan como PNG o SVG, y un tablero se puede compartir con un enlace para que otras personas lo vean sin cuenta. Solo necesitas una cuenta para guardar y volver a abrir tus tableros.",
  },
  de: {
    h: "Was ist Craftisle Draw?",
    p: "Craftisle Draw ist ein kostenloses Online-Whiteboard, mit dem du im Browser Flussdiagramme, Skizzen und einfache Zeichnungen erstellst. Formen, Pfeile, Text und Freihandstriche lassen sich als PNG oder SVG exportieren; ein Board kann per Link geteilt werden und ist ohne Konto lesbar. Ein Konto brauchst du nur, um Boards zu speichern und wieder zu öffnen.",
  },
  fr: {
    h: "Qu'est-ce que Craftisle Draw ?",
    p: "Craftisle Draw est un tableau blanc en ligne gratuit pour dessiner des organigrammes, des schémas et des croquis dans le navigateur. Formes, flèches, texte et tracés à main levée s'exportent en PNG ou SVG, et un tableau se partage par lien, consultable sans compte. Un compte n'est nécessaire que pour enregistrer et rouvrir vos tableaux.",
  },
  pt: {
    h: "O que é o Craftisle Draw?",
    p: "O Craftisle Draw é um quadro branco online gratuito para desenhar fluxogramas, esquemas e rascunhos no navegador. Formas, setas, texto e traços à mão livre podem ser exportados em PNG ou SVG, e um quadro pode ser compartilhado por link para leitura sem conta. A conta só é necessária para salvar e reabrir seus quadros.",
  },
  ru: {
    h: "Что такое Craftisle Draw",
    p: "Craftisle Draw — бесплатная онлайн-доска для схем, блок-схем и набросков прямо в браузере. Фигуры, стрелки, текст и штрихи от руки экспортируются в PNG или SVG, а доской можно поделиться по ссылке — открыть её можно без аккаунта. Аккаунт нужен только для сохранения и повторного открытия досок.",
  },
  ko: {
    h: "Craftisle Draw란?",
    p: "Craftisle Draw는 브라우저에서 순서도, 도식, 간단한 스케치를 그리는 무료 온라인 화이트보드입니다. 도형, 화살표, 텍스트, 자유 곡선은 PNG나 SVG로 내보낼 수 있고, 보드는 링크로 공유해 계정 없이도 볼 수 있습니다. 저장하고 다시 여는 경우에만 로그인이 필요합니다.",
  },
  ar: {
    h: "ما هو Craftisle Draw؟",
    p: "Craftisle Draw هو سبورة بيضاء مجانية على الإنترنت لرسم المخططات الانسيابية والرسوم التوضيحية والمخططات السريعة في المتصفح. يمكن تصدير الأشكال والأسهم والنصوص والخطوط اليدوية بصيغة PNG أو SVG، ويمكن مشاركة اللوحة برابط يفتحه الآخرون دون حساب. الحساب مطلوب فقط لحفظ اللوحات وإعادة فتحها.",
  },
  it: {
    h: "Cos'è Craftisle Draw?",
    p: "Craftisle Draw è una lavagna online gratuita per disegnare diagrammi di flusso, schemi e bozze nel browser. Forme, frecce, testo e tratti a mano libera si esportano in PNG o SVG e una lavagna può essere condivisa con un link, visibile senza account. L'account serve solo per salvare e riaprire le lavagne.",
  },
  tr: {
    h: "Craftisle Draw nedir?",
    p: "Craftisle Draw, tarayıcıda akış şemaları, diyagramlar ve hızlı taslaklar çizmek için ücretsiz bir çevrimiçi beyaz tahtadır. Şekiller, oklar, metinler ve serbest çizimler PNG veya SVG olarak dışa aktarılabilir; tahta bir bağlantıyla paylaşılır ve hesap olmadan görüntülenebilir. Hesap yalnızca tahtaları kaydetmek ve yeniden açmak için gerekir.",
  },
  id: {
    h: "Apa itu Craftisle Draw?",
    p: "Craftisle Draw adalah papan tulis online gratis untuk menggambar diagram alur, skema, dan sketsa di browser. Bentuk, panah, teks, dan goresan tangan dapat diekspor ke PNG atau SVG, dan papan bisa dibagikan lewat tautan sehingga orang lain dapat melihatnya tanpa akun. Akun hanya diperlukan untuk menyimpan dan membuka kembali papan.",
  },
  vi: {
    h: "Craftisle Draw là gì?",
    p: "Craftisle Draw là bảng trắng trực tuyến miễn phí để vẽ lưu đồ, sơ đồ và phác thảo ngay trong trình duyệt. Hình khối, mũi tên, chữ và nét vẽ tay có thể xuất ra PNG hoặc SVG; bảng có thể chia sẻ bằng liên kết và người khác xem được mà không cần tài khoản. Tài khoản chỉ cần khi lưu và mở lại bảng.",
  },
  ro: {
    h: "Ce este Craftisle Draw?",
    p: "Craftisle Draw este o tablă online gratuită pentru desenat diagrame, scheme și schițe în browser. Formele, săgețile, textul și liniile desenate de mână se exportă în PNG sau SVG, iar tabla poate fi partajată printr-un link și vizualizată fără cont. Contul este necesar doar pentru salvarea și redeschiderea tabelelor.",
  },
};

export default function LocaleIntro({ locale }: { locale: string }) {
  const intro = INTROS[locale];
  if (!intro) return null;
  return (
    <section className="mt-16 pt-16 border-t border-gray-200" aria-labelledby="about-draw-heading">
      <h2 id="about-draw-heading" className="text-2xl font-bold text-gray-900 mb-4">
        {intro.h}
      </h2>
      <p className="text-gray-600 mb-4">{intro.p}</p>
    </section>
  );
}
