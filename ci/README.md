# CI の上流 package link

上流の npm 公開（RC）より前でも、下流の CI の試験を開発中の上流で流すための仕組みです。`upstream-links.json` に宣言した公開上流を、CI の install の後に作業場所の外（`$RUNNER_TEMP/upstreams/<repo>`）へ clone し、build してから、下流の `node_modules` をその clone への symlink に差し替えます。CI でだけ呼ぶので、outer workspace の手元の pnpm link には影響しません。

## 宣言の書き方と制約

```json
[
  { "package": "@maplat/transform", "repository": "code4history/MaplatTransform", "ref": "master" },
  { "package": "@c4h/weiwudi", "source": "npm" }
]
```

- **clone できるのは `code4history/*` の公開 repo の `master` と、`train/YYYY-MM` の形の枝だけ。** それ以外の repository・ref（ほかの枝・tag・SHA・fork・`nayutainc/*`）は、script が失敗して拒みます。
- `train/YYYY-MM` を指すのは、上流の `master` にまだ無い変更を、同じ名前の枝の上で先に使うときです。その枝が `master` に入ったら、`ref` を `master` に戻します。
- `{ "package": ..., "source": "npm" }` は「上流が依存しているが、意図して npm の版を使う」宣言です（clone しません）。
- **link した上流が `dependencies`・`optionalDependencies`・`peerDependencies` に持つ `@maplat/*`・`@c4h/*` は、すべて宣言が要ります**（`master` か `train/YYYY-MM` で link するか、`source: "npm"` か）。宣言が無いと失敗します。黙って npm の版で上流を build させないためです。
- 上流同士の依存（例: Core → Transform）は、同じ clone を指す symlink でつなぎます。

## 上流の側の条件

link する上流の repo は、次を満たす必要があります。満たさなければ script が失敗します。

- `ci/pnpm-workspace.ci.yaml` があること（clone の直下へ `pnpm-workspace.yaml` として写し、`pnpm install --frozen-lockfile --ignore-scripts` する）
- `package.json` の `name` が宣言の `package` と一致すること
- `package.json` に `build` script があること。script は `bash -e -c` で、`node_modules/.bin` を PATH の先頭に置いて実行します。`build` の中の `pnpm run <名前>` は、その script の中身に展開します（pnpm の自動 install を起こさないため）。`pnpm run` に option を付けた形（`pnpm run -r build` など）は展開できず失敗します

## build の順序と記録

- **dist を Git で追跡している上流（Transform・Core・Tin・Atlas）も、必ず clone で build します。** 追跡している dist は src だけの commit で古くなりうるので、そのままは使いません。
- build は上流の上流から順に行います（例: Transform → Core → Tin → …）。Core の dist は Transform を同梱するので、先に build した Transform の clone を Core の clone へ link してから Core を build します。こうして、下流が実行時に使う Transform が、記録した Transform の SHA と一致します。
- 上流の clone は install 時の lifecycle script を保留し、依存の symlink を張る**前に** `pnpm rebuild --pending` で回します。pnpm 12 の `pnpm rebuild` は（`--pending` でも名前指定でも）node_modules の symlink を lock どおりに張り直すので、link の後に回すと差し替えた link が npm の版へ戻るためです。rebuild は上流自身の `prepare` も流し、link の前だと npm の版に対して build して落ちるので、rebuild の間だけ上流の package.json から `prepare` を外して戻します（build はこの後で必ず明示して流します）。下流で install の script を止めている場合（MaplatTin は `--ignore-scripts`。prepare = build が未公開の上流 API を型検査で使うため）も、link の script が下流の根で link より先に `pnpm rebuild --pending` を回します。宣言が空でも回します。
- 最後に、各 clone の HEAD が clone した時の SHA のままであること、下流と上流の clone の symlink が宣言どおりの clone を指すことを確かめます。
- 結果は Actions のログと Step summary の表（Package・Source・SHA・Build）に出ます。追跡している dist が commit と違っていた件数も Build の欄に出ます（0 でないなら、上流の master の dist が src に追いついていません）。

## どの workflow で link するか

| repo | link する workflow | link しない workflow |
|---|---|---|
| MaplatTin | `ci.yml`（試験）・`deploy.yml`（Pages のデモ） | `publish.yml`（npm 公開） |
| MaplatCore | `test.yml`（試験）・`deploy.yml`（Pages のデモ） | `publish.yml`（npm 公開） |
| Maplat | `ci.yml`（試験と gh-pages のデモ配備） | `publish.yml`（npm 公開） |
| MaplatEditor | `test.yml`（smoke・e2e） | `build.yml`（Build and Release）・`test-windows.yml` |
| MaplatCorePro | `test.yml`（試験・e2e） | — |

- **デモ（Pages）は master の姿を見せるものなので、試験と同じく上流 master をつなぎます。** 公開の秘密（npm の token・署名の鍵）を参照する job には入れません。上流の build script を実行するためです。
- **MaplatEditor の `build.yml`（Build and Release）は署名の秘密を持つので link を入れません。そのため、上流の未公開 API を使う変更が master に入ると、`build.yml` は RC（上流の npm 公開と依存の引き上げ）まで赤のままです。** これは想定どおりで、試験の合否は `test.yml` で見ます。
- npm への公開の workflow は、npm の版の依存で build します（公開物に clone の中身が混ざらないようにするため）。

## 手元の試験と link の関係

- **e2e の一部は、link した上流 master（未公開）の形に合わせてあります。** たとえば 2027-01 トレインでは、Quyuan 2.0・Chuci 2.0（Swiper を使わない版）の DOM（`.cc-slide img.viewer`・`qy-viewer qy-viewer-inner` など）を見ています（この例は RC で依存を引き上げたら消します）。**upstream をつながない手元（npm の Quyuan 1.x のまま）では、これらの e2e は赤になります。**
- **NayutaProducts の outer workspace では `link-upstreams.mjs` を打たないでください。** script は root で `pnpm rebuild --pending` を回し、`node_modules/@maplat/*`・`@c4h/*` を一時 clone への symlink に差し替えるので、outer の兄弟の link が壊れます。outer では、兄弟の Quyuan・Chuci が 2.0 の checkout なら、link なしでそのまま緑になります。
- **CI と同じ形で流すのは、outer の外の単独 clone でだけ**にします。手順は CI と同じです。
  1. `cp ci/pnpm-workspace.ci.yaml pnpm-workspace.yaml`
  2. `pnpm install --frozen-lockfile`
  3. `node scripts/ci/link-upstreams.mjs`（`RUNNER_TEMP` を付けると clone の置き場所を変えられます）
- RC で依存を引き上げれば、link なしでも緑に戻ります。

## 戻し方

- **上流ごとに 1 行ずつ外せます。** その上流の npm の版が公開され、`package.json` と lock をその版へ引き上げたら、その上流の行を消します。ただし、まだ link している別の上流がその上流に依存している場合（例: Core を link したまま Transform を外す）は、行を消す代わりに `{ "package": "@maplat/transform", "source": "npm" }` に書き換えます。
- **全部外す（`[]` にする）と、通常の npm の版に戻ります。** clone も symlink もしません（`pnpm rebuild --pending` だけ回します）。
- **次のトレインで足し直すとき**は、開発中の上流の行を `{ "package": ..., "repository": "code4history/<Repo>", "ref": "master" }` で足し、その上流が依存する `@maplat/*`・`@c4h/*` の宣言（master か npm）も足します。宣言の漏れは CI が失敗で教えます。足したら、CI の Step summary で SHA と build の順序を確かめます。

## script の同期

`scripts/ci/link-upstreams.mjs` は 5 つの下流 repo（MaplatTin・MaplatCore・Maplat・MaplatEditor・MaplatCorePro）に**同一内容**で置きます。直すときは 5 本を同じ中身にそろえてください（`md5sum` が一致すること）。
