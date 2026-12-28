# 戦闘演出スタジオ

[スタジオを開く](../battle.html)　｜　[DotEditor](../animation.html)

木刀を選び、命中の時刻の右にある ＋ を押すと、400 ms が 410 ms に変わります。すぐ横の ▶ で再生してください。命中音だけを遅らせたいときは「命中音」の行の ◆ を右へ動かします。右欄の「命中音とエフェクトを揃える」で同期を戻せます。

## 素材を用意する

1. DotEditor の「戦闘演出」でイベント発生コマを設定し、作品にレイヤーを追加します。「時刻を演出スタジオへ」または「作品全体のイベント JSON を保存」を使います。JSON を保存した場合はスタジオの「読み込み」で開きます。
2. 時刻だけを開いた時点では、選択中の作例が動きます。絵を変えるには「素材の編集」で画像版・ノード版などの「差し替え」から DotEditor の作品またはノードを開きます。ノード付き作品は DotEditor の「ノード」で調整し、レイヤーへ反映してから「演出へ戻す」を押します。画像版には原画や編集レイヤーが残ります。
3. 風切り音と命中音は別々の AIMusic ノードです。「素材の編集」で各音の「編集」を選び、音色や減衰を変えたら「演出へ戻す」を押します。手元の aimusic-nodes v1 を開くと、AIMusic の合成処理を使って WAV が生成されます。掛け声や差し替えた WAV は AIMusic の波形編集で範囲を選択し、「選択を演出へ戻す」を押します。
4. 「左右比較」では同じ時刻、同じ攻撃、同じ音で両方のエフェクトを重ねずに並べます。映像のみ、音声のみでも再生できます。青い線や火花の始まりが異なるときは「素材の編集」で各素材の打点のコマを設定します。ここだけは画面表示に合わせて1始まりです。

## 時刻と音の調整

入力の events.json は DotEditor の配列形式、clip.json は events を持つオブジェクトです。AIMusic-sync-1 の sync.json にも対応します。フレーム番号はレイヤー内で0始まり、ms は作品先頭からの時刻です。演出の基準は ms です。異なるレイヤーの同名イベントは layer で区別します。1作品64打まで、イベント時刻は0〜120,000 ms、音声は各30秒以内です。各打は同じ素材セットを参照します。

命中を動かすと初期状態ではエフェクト、命中音、ヒットストップ、画面振動、ダメージ表示の時間差を保ちます。キャラの移動開始、掛け声、風切り音は独立です。攻撃開始が命中より後にならないように調整してください。命中より前に作業したい場合は早めのコマを選びます。画面を止めている間も音声とダメージ表示の時計は進みます。止めの期間が重複した場合は重なった時間を二重に加算しません。

「音源内の打点」は音声ファイルの先頭から合わせたい瞬間までの時間です。音声の開始時刻はトラック上の時刻から音源内の打点を引いた値です。開始時刻が負でも先頭からの再生では前の音を含めます。途中再生ではその時刻まで進んだ波形位置から始めます。波形検出は左右どちらかが全体の最大絶対振幅の4％に初めて達する位置です。風切りと衝突が混ざった音では、衝突の位置を手動で指定してください。半速再生は音程も下がります。

## 保存と再開

「JSON 保存」は battle-cue 版1 の時刻・設定・素材参照を保存します。作例の標準素材か、現在読み込まれている同じ素材と一緒に使います。別のPCへ移すときや素材を変えた後は「Phaser 3 出力」でZIPを保存してください。ZIPをそのままスタジオで開くと素材と設定が復元されます。直近の変更1件は、ブラウザーの保存領域が有効な場合に限り「読み込み」から復元できます。

- show.json の assets は画像と音のファイル、編集元、寸法、フレームごとの ms、打点 peak を持ちます。画像の peak は0始まりです。shots は各打の9項目で、音の anchorMs は WAV 内の打点、level は音量の百分率です。origin は元のコマ番号と時刻の記録です。
- events.json は他のツールに渡す現在の時刻です。時刻を動かした場合は元のコマ番号を流用しません。読み込んだイベント原本は source/events.json に別途保存されます。
- media は PNG シートと48 kHzの WAV、edit は DotEditor.motion の各レイヤーとノード、AIMusic の編集用 JSON です。WAV 単独で読み込んだ素材には元の合成ノードはありません。
- index.html と player.js は Phaser 3 の再生例です。展開したフォルダーで `python -m http.server 8000` を実行し、[ローカル再生ページ](http://localhost:8000/) を開きます。

## Phaser 3 に組み込む

ゲームの Phaser 3 を読み込んだ後に player.js を通常の script で読み込みます。次は画面全体に見本を出す独立したシーンの例です。読み込むファイルは展開した ZIP のまま assets/wood/ に配置します。

```js
function preload() {
  BattleCue.preload(this, 'assets/wood/', 'wood')
}

function create() {
  const attack = BattleCue.create(this, {
    key: 'wood', x: 384, y: 164, variant: 'image',
    onHit(index, drawMs, hitMs) { console.log(index, drawMs, hitMs) }
  })
  this.input.on('pointerdown', () => attack.play())
  this.events.once('shutdown', () => attack.stop())
}
```

attack.variant('node') で表示を切り替え、attack.seek(400) で時刻を指定します。再生開始はユーザー操作に結び付けます。Web Audio が使える Phaser 3 を想定します。既存ゲームに組み込む際は戦闘判定や効果音の二重発火に注意してください。この再生例は専用の CanvasTexture に背景とキャラクターを描きます。湯けむり団地の戦闘処理・採用音源・マップ・セーブデータへの変更はありません。

## 開発用

DotEditor と AIMusic を同じ親フォルダーに並べ、両方のパッチを適用します。親フォルダーを HTTP で配信し、/DotEditor/battle.html を開きます。素材編集の往復には両方が同じオリジンである必要があります。単体 HTML はエディタを組み込んでいるためサーバー不要です。

再ビルドには Node.js、esbuild、fflate、Playwright と Chromium を使います。両リポジトリの親フォルダーで次を実行します。

```sh
npm install --no-save esbuild fflate playwright
npx playwright install chromium
node DotEditor/battle/src/build.cjs
node DotEditor/battle/test/verify.cjs
```

標準のビルドは収録済み stock.zip を使います。作例自体を再生成する場合のみ、同じ階層に onsen を置き、FFmpeg を用意してビルドに --stock を付けます。オンデマンドの外部音源取得はありません。テストは親フォルダーの results に再生一式と検証結果を出力します。別の Chromium を使う場合は環境変数 CHROMIUM_PATH を指定します。

## 素材

キャラ・敵・掛け声は TomTomYoung/onsen の battleCast.webp、battleFoes.webp、js/kiai.js の既存素材を作例用に使用。画像とノードのエフェクトは DotEditor の「青月」「芯砕き」「打ち抜き」「紫電落とし」「雷電炸裂」です。ステージ、攻撃用の動き、風切り・命中用のノード構成はこの作例用に作成しました。Phaser と fflate のライセンスを同梱しています。
