# 資格学習ノート v0.17

一つの公開サイトの下に、資格別の学習アプリを置く構成です。トップの資格一覧からデータベーススペシャリスト版を開けます。LinuC、CCNA、AWS資格、情報処理安全確保支援士は追加予定として案内しています。

| パス | 内容 |
|---|---|
| 公開ルート | 資格一覧と旧版からの移行案内 |
| db/ | データベーススペシャリスト。教材512、確認230、実践・記述52 |
| docs/ | 公開、履歴移行、他資格の配置・検証手順 |

公開元が `https://OWNER.github.io/REPO/` の場合は資格一覧がそのURL、DB版が `https://OWNER.github.io/REPO/db/` です。独自ドメインのルートへ公開すれば、DB版は `https://study.example.com/db/` の形になります。

- [公開・移行・資格追加の手順](docs/Deployment.md)
- [検証結果](docs/Verification.md)
- [DB版の教材一覧](db/docs/Curriculum.csv)
- [DB版の添付SQL資料対応表](db/docs/SQL-PDF-coverage.md)
