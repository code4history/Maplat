# CI の上流 package link

`upstream-links.json` に宣言した公開上流を CI の install 後に作業場所外へ clone し、下流の `node_modules` からその clone へ symlink します。上流の依存に設定内の別 package がある場合も同じ clone を指し、dist が Git 管理外なら build してから下流のテストを実行します。適用結果の SHA は Actions のログと Step summary に出ます。設定を空配列にするとこの処理は何も link せず、通常の npm 依存が使われます。

`link-upstreams.mjs` は5つの下流 repo に同一内容で置いています。修正時は MaplatEditor、MaplatCorePro、MaplatCore、MaplatTin、Maplat の5本を同じ commit に更新してください。CI のみで呼ぶため、outer workspace のローカル pnpm link には影響しません。

上流 clone は install 時の lifecycle script を保留し、同じ clone の依存 symlink を張った後に `pnpm rebuild --pending` を実行します。下流でも install が未公開 API を使う prepare を起動しないよう必要な場合は install script を抑止し、link script が pending dependency script を再実行します。
