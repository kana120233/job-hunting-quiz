# ブラウザ検証記録

実施日：2026-10-04（日本時間）
対象：hyuga912 / localhostのみ。Codex In-app Browser（Chromium）で実操作。

## 結果

| 確認 | 結果 | 観測内容 |
|---|---|---|
| START → Q1 | PASS | 開始ボタンで固定Q1へ。見出しへフォーカス移動 |
| 未回答で進めない | PASS | 次へはdisabled。操作要求もdisabledとして拒否され、Q1のまま |
| 回答 → 次へ | PASS | Spaceで選択、次へが有効になりEnterでQ2へ |
| Q3 → 戻る → Q2 | PASS | Q2の「はい」がaria-pressed=trueで保持 |
| 回答変更 | PASS | 「いいえ」へ変更後、進んで戻っても変更を保持。「はい」はfalse |
| Q10 → 結果 | PASS | 最終ボタン「診断結果を見る」、結果見出しへフォーカス |
| ケースA | PASS | 25 / 67 / 67 → 自己分析 |
| ケースB | PASS | 75 / 33 / 67 → 企業分析 |
| ケースC | PASS | 75 / 67 / 33 → 選考対策 |
| 同点 | PASS | 75 / 33 / 33 → 企業分析。全0・全100 → 自己分析 |
| 全100の文言 | PASS | 「自己分析をもう一歩深めよう」と準備を認める文言 |
| retry | PASS | STARTへ戻る。再開時Q1、選択false/false、進捗0%、次へ・戻るdisabled、旧結果行0 |
| keyboard | PASS | Tabで選択肢・次へへ移動、Spaceで回答、Enterで進む。選択時にDOMを置換せずフォーカス保持 |
| Console errors / warnings | PASS | 0 / 0 |
| CTA | PASS | https://me-mories.jp/ 。公式サイトのリンクと一致、noopener noreferrer付き |

## レスポンシブ

375 / 390 / 430 / 768 / 1024 / 1440pxで確認。
START・Q1〜Q10・RESULT等、126件のレイアウト観測で以下すべてPASS。

- documentのscrollWidthがclientWidthを超えない
- 操作ボタン・CTAの高さ44px以上
- ボタン・CTA内に横方向の文字切れなし
- すべての画面の本文最大幅720px
- 長いQ7、Q10の結果ボタン、3カテゴリーのスコア表示が収まる

DOMで幅を計測し、375pxと1440pxの画面を画像でレビューしました。
ユーザーの要望に合わせ、回答を「はい／いいえ」に変更。英語の飾り見出し、イラスト、大きな丸角、カードの重なりを撤廃し、本文・区切り線を中心に再構成しました。結果の具体的な取り組みをスコアより先に表示します。
CSSでfocus-visibleとprefers-reduced-motionに対応し、選択状態は色と「選択中」の両方で表示。
スクリーンリーダー対応は見出しフォーカス・role=status・aria-pressed・progressbar属性を確認。
VoiceOver/NVDAおよび実機OSでの読み上げ・操作は未実施です。

## 自動ロジックテスト

`node --test --test-isolation=none tests/diagnostic.test.cjs`：12件PASS。
全1,024パターンを、分子・分母の交差積と明示順位による独立した期待値と照合。
D/Eは自己分析4問で発生しない33/67を含むため、指定された割合を直接入力して検証。

## キャプチャ

- start-desktop.jpg（1440px）
- question-desktop.jpg（1440px）
- result-desktop.jpg（1440px・自己分析）
- start-mobile.jpg（375px）
- question-mobile.jpg（375px・変更した回答を保持）
- result-mobile.jpg（375px・自己分析）

静的な画面キャプチャはfull pageで保存。個人情報は入力・収集していません。
