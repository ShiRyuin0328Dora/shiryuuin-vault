# 正式召喚 API 契約案

設計のみ。既存 summon-ticket-design.md に従う。実行基盤・費用・発行条件は未決定。

## 認証
すべての正式権利操作でサーバーが Firebase ID トークンを検証し、Google プロバイダーと UID を確認する。UID はリクエスト本文から信用しない。未認証・他人の権利は拒否する。

## 操作案
- list: 自分の権利と確定済み結果のみ返す。ページ分割する。
- receive(rightId, requestId): stored → ready。
- redeposit(rightId, requestId): ready → stored。正式上限が決定した後、所有者別保管数と同一トランザクションで検査する。
- redeem(rightId, requestId): ready → redeemed。サーバーで景品を決定し、権利・景品記録・冪等性記録を同時確定する。
- result(rightId): 所有者のみ確定済み結果を再取得する。再抽選しない。

## 保存案
権利: rightId, ownerUid, state, issuedAt, updatedAt, resultId（使用済みのみ）。結果: rightId, ownerUid, prizeId, gemId, redeemedAt, catalogVersion。冪等性: UID と requestId の組をキーに操作種別・対象・確定応答を記録。同一キーで異なる操作は拒否。抽選候補・未所持優先の判定はサーバー側で行い、同一所有者の並行抽選でも整合するよう所有者別の管理記録をトランザクションで更新する。クライアントからの直接書き込みは禁止。発行は別の管理操作とし、公開クライアントには提供しない。

## 失敗時
通信切断・タイムアウト時は結果不明として同一 requestId で再試行、または result を確認。確定前に景品表示しない。使用済み札の別 requestId による再抽選は禁止。ログに認証トークンや発行トークンを残さない。

## 検証
未認証、別 UID、同時 redeem、同一 requestId 再送、異なる操作でのキー再利用、満杯、応答消失、無料ガチャ独立、模擬データ非移行を検証する。Firebase Emulator 等の隔離環境を候補とする。本番設定・課金・実権利発行は未変更。
