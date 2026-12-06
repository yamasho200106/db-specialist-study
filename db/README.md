# DBスペシャリスト 学習ノート v0.17 資格ポータル版

資格学習ノートの db/ に配置するGitHub Pages用の静的PWAです。公開や移行の手順は上位フォルダの docs/Deployment.md を参照してください。教材512項目、確認問題230問、実践・記述52問を収録しています。準備が済むと、教材、問題、記述演習、SQLite実習をオフラインで利用できます。

- [GitHub Pages更新・iPhone確認手順](docs/GitHub-Pages-and-iPhone.md)
- [全学習項目](docs/Curriculum.csv)
- [添付PDFとアプリのSQL対応表](docs/SQL-PDF-coverage.md)
- [IPAシラバス対応表](docs/IPA-coverage.md)
- [検証結果](docs/Verification.md)
- [参照資料](docs/Sources.md)
- [残課題](docs/Remaining-work.md)

教材の試験・実務重要度は各5段階の教材独自評価です。試験は出題範囲・問題の解読への寄与、実務は頻度・障害予防などへの影響を基準に評価します。旧教材の実務重要度は、従来の表示値を引き継いだ項目があります。

履歴は localStorage の db-study-v1 に保存されます。外部のDB・APIは不要で、学習内容や回答履歴を送信する処理はありません。公式資料を開く操作はリンク先に接続します。

大分類 → 中分類 → 小分類の順に教材を探せます。教材一覧の「学習状態」で未学習・学習済み・しおり付きを選べます。教材詳細の末尾から同じ分野の次の未学習項目へ進めます。SQL教材12項目、確認問題34問、実践・記述演習10問を追加しました。

SQL実習に必要なSQLite本体と初期データは、`sql-worker-v13.js` に含まれます。GitHub Pagesの公開フォルダへ必ず配置し、HTTPSの公開URLから開いてください。

PDFの受注データはSQL実習の「PDFの受注モデルを準備」から利用できます。PostgreSQL 16用の初期化SQLは `docs/sql-commute-postgresql.sql` に同梱しています。
