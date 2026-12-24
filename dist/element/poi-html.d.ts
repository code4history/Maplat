/**
 * POI の html を Shadow DOM の中へ描いた入れ物を返す。
 * @param html 表示する HTML（多言語の値は呼び出し側で選んでから渡す）
 * @param noScroll 真なら内部のスクロールを持たせない（旧 enablePoiHtmlNoScroll・`enable-poi-html-no-scroll`）
 */
export declare function buildPoiHtml(html: string, noScroll: boolean): HTMLElement;
/**
 * POI の url の iframe に付ける sandbox（SR-DEC26-B2-3）。主な狙いは、埋め込んだページに**最上位の文書を遷移させる**
 * 権限を与えないこと（`allow-top-navigation*` を入れない）。表示・スクリプト・フォーム・別タブは動く。
 * 旗を入れていないので枠の中で止まるもの: `alert`・`confirm`・`prompt`・`print` のダイアログ、`<a download>` の
 * ダウンロード、pointer lock、presentation、画面の向きの固定、`requestStorageAccess`、PDF の表示（Chrome 系は
 * sandbox の iframe の中で PDF を出さず、旗では直せない。PDF は POI の `directgo`（`blank`）で新しいタブに開く）。
 *   - `allow-same-origin`: 外すと埋め込み先が自分の Cookie・storage を使えず、地図・動画の埋め込みが崩れる
 *   - `allow-popups-to-escape-sandbox`: 外すと埋め込みの中のリンクから開いた別タブまで sandbox を引き継ぎ、
 *     開いた先のページが表示できなかった（OpenStreetMap の埋め込みで実測）
 * 相対 URL（同じオリジンのページ）は `allow-scripts` と `allow-same-origin` が揃うので境界にならない
 * （同じオリジンの内容は信頼する前提。旧からの扱い）。
 */
export declare const POI_IFRAME_SANDBOX = "allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox";
/**
 * POI の url の iframe の referrerPolicy（SR-DEC26-B2-3）。別オリジンの埋め込み先にはアプリの**オリジンだけ**を送る
 * （同じオリジンへは全 URL、https から http へは送らない）。ページが referrer の方針を緩めていても、この iframe は
 * これで固定する。
 * `no-referrer` にしないのは、YouTube の埋め込みが Referer の無い要求を「動画プレーヤーの設定エラー」で
 * 断ったため（実測）。
 */
export declare const POI_IFRAME_REFERRER_POLICY = "strict-origin-when-cross-origin";
/**
 * POI の url を iframe にしたものを返す。http/https（相対 URL を含む）でなければ undefined
 * （呼び出し側は何も出さない）。吹き出しとマーカー一覧の本文の両方がこれを使う。
 */
export declare function buildPoiIframe(url: string, noScroll: boolean): HTMLIFrameElement | undefined;
/** `buildPoiBody` の結果。`kind: "none"` のときは html も url も無い（呼び出し側がメディア・住所などを描く）。 */
export type PoiBody = {
    kind: "html";
    node: HTMLElement;
}
/** url があった。許可されない URL なら `node` は null（何も出さない。メディア等にも進まない） */
 | {
    kind: "url";
    node: HTMLIFrameElement | null;
} | {
    kind: "none";
    node: null;
};
/**
 * POI の吹き出しの本文の分岐（**html があれば url は見ない**。旧 `poiWebControl` と同じ優先順）。
 * 要素の `#renderPoi` と、実ブラウザの隔離の検証（`e2e/fixtures/poi-html-probe.ts`）の両方がこれを呼ぶ
 * （テスト側に分岐を写さない）。
 *
 * @param data POI の `html`・`url`（多言語の値でもよい。分岐は値があるかどうかで決め、文字は `translate` で選ぶ）
 * @param noScroll 真なら内部のスクロールを持たせない
 * @param translate 多言語の値から文字を選ぶ関数（既定: 文字列はそのまま、それ以外は ""）
 */
export declare function buildPoiBody(data: {
    html?: unknown;
    url?: unknown;
}, noScroll: boolean, translate?: (value: unknown) => string): PoiBody;
