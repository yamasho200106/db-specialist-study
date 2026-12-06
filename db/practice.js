const cases=[
['SQL','NULLと集約','sales(id, amount) = (1,100),(2,NULL),(3,200)','SELECT COUNT(*), COUNT(amount), SUM(amount) FROM sales;','3, 2, 300','COUNT(*)は全行、COUNT(列)は非NULL、SUMは非NULLの合計。'],
['SQL','外部結合','customer(id) = 1,2。orders(customer_id) = 1,1。','SELECT c.id, COUNT(o.customer_id) FROM customer c LEFT JOIN orders o ON c.id=o.customer_id GROUP BY c.id ORDER BY c.id;','(1,2), (2,0)','未一致行はNULLで補完される。COUNT(*)なら顧客2も1になる。'],
['SQL','穴埋め：重複なし','商品ごとの購入顧客数を求める。','SELECT product_id, COUNT( [空欄] ) FROM sales GROUP BY product_id;','DISTINCT customer_id','同じ顧客の複数購入を1件にする。'],
['SQL','反結合','注文のない顧客を抽出する。orders.customer_idにはNULLが入り得る。','SQLを記述してください。','SELECT c.* FROM customer c WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id=c.id);','NOT INはNULLの影響を受ける。'],
['SQL','順位','得点が100,100,80の3人を降順に並べる。','RANK()とDENSE_RANK()の結果は？','RANK: 1,1,3 / DENSE_RANK: 1,1,2','RANKは同順位の人数分だけ次の順位が飛ぶ。'],
['SQL','条件付き集計','店舗別に返品金額だけを集計する。','SELECT shop_id, SUM([空欄]) FROM sales GROUP BY shop_id;','CASE WHEN type = \'return\' THEN amount ELSE 0 END','返品がない店舗でも0を得られる（店舗の売上行が存在する前提）。'],
['設計','第2正規形','R(注文ID, 商品ID, 商品名, 数量)。キーは(注文ID, 商品ID)。商品ID→商品名。','分解後の関係を記述する。','商品(商品ID, 商品名)、注文明細(注文ID, 商品ID, 数量)','非素属性の商品名が候補キーの一部に従属する。'],
['設計','第3正規形','社員(社員ID, 部門ID, 部門名)。社員ID→部門ID、部門ID→部門名。','分解後の関係を記述する。','社員(社員ID, 部門ID)、部門(部門ID, 部門名)','部門名は社員IDに推移的に従属する。'],
['設計','多対多','学生と科目は多対多。履修日を保存する。同じ学生・科目の履修は1回まで。','中間表の主キーと外部キーを決める。','履修(学生ID, 科目ID, 履修日)、PK(学生ID, 科目ID)、各IDはFK','履修日は関連自体の属性。'],
['設計','価格履歴','商品マスタの単価は変更される。過去の注文金額は変えてはいけない。','どこに何を保存するか。','注文明細に注文時単価を保存する。','現在単価と注文時単価は異なる業務上の事実。'],
['午後対策','二重集計','注文に明細2行と支払3行がある。両方を注文IDで結合して金額をSUMした。','問題点と対策を記述する。','6行に増幅される。明細と支払を別々に注文単位で集約してから結合する。','集計前の粒度を確認する。'],
['午後対策','競合登録','会員番号の存在確認後、INSERTする処理が並行実行される。','重複を防ぐ対策は？','会員番号にUNIQUE制約を設定し、制約違反時の処理を実装する。','存在確認だけでは確認と登録の間に競合が発生する。'],
['午後対策','在庫更新','在庫10個を2端末が読み、各3個販売して在庫7を保存した。','現象と対策を記述する。','更新消失。UPDATE stock SET qty=qty-3 WHERE id=? AND qty>=3 のような原子的更新を行い更新件数を確認する。','読んだ値をアプリで計算して上書きする方式に注意。'],
['午後対策','障害回復','毎日0時にバックアップし、ログを継続保存している。14時に誤削除した。','誤削除直前に戻す方法は？','バックアップを別環境に復元し、ログを誤削除直前まで適用するPITR。','必要なログが揃っていることが前提。復元後の業務整合性も確認する。']
];

const supplementalCases = [
  {
    "id": "case-v10-1",
    "group": "SQL穴埋め",
    "title": "月別集計の境界",
    "context": "ordered_onはISO形式の日付。12月に始まる注文を日付範囲で求める。",
    "prompt": "WHERE ordered_on >= '2026-12-01' AND [空欄] を補え。",
    "answer": "ordered_on < '2027-01-01'",
    "rubric": "1月1日を含めない。列に関数をかけず範囲を指定する。",
    "alternative": "境界の型が日付なら DATE リテラルを使うPostgreSQLの等価式。"
  },
  {
    "id": "case-v10-2",
    "group": "SQL記述",
    "title": "支払のない確定注文",
    "context": "ordersとpaymentを使う。確定をpaidとする。",
    "prompt": "支払が0件の確定注文IDだけを昇順に取得せよ。",
    "answer": "SELECT o.id FROM orders o WHERE o.status='paid' AND NOT EXISTS (SELECT 1 FROM payment p WHERE p.order_id=o.id) ORDER BY o.id;",
    "rubric": "paid に限定し、注文ごとの不在を判定する。",
    "alternative": "LEFT JOINでpayment_id IS NULLを検査する方法。"
  },
  {
    "id": "case-v10-3",
    "group": "SQL記述",
    "title": "店舗担当向けの注文検索",
    "context": "customerは顧客登録が必須。注文は顧客なしを許す。",
    "prompt": "注文がない顧客も残し、paid注文だけの件数を顧客別に求めよ。",
    "answer": "SELECT c.id, COUNT(o.id) AS paid FROM customer c LEFT JOIN orders o ON o.customer_id=c.id AND o.status='paid' GROUP BY c.id ORDER BY c.id;",
    "rubric": "左側の全顧客を保持し、NULL補完行を数えない。",
    "alternative": "相関副問い合わせ内でCOUNT(*)を使う方法。"
  },
  {
    "id": "case-v10-4",
    "group": "SQL不具合",
    "title": "NULLによる反結合の脱落",
    "context": "サンプルの orders.customer_id にはNULLがある。",
    "prompt": "SELECT id FROM customer WHERE id NOT IN (SELECT customer_id FROM orders); が顧客3を返さない理由と修正を示せ。",
    "answer": "NULLとの比較がUNKNOWNとなる。SELECT c.id FROM customer c WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id=c.id);",
    "rubric": "NULLの影響と顧客3が抽出される対応を書く。",
    "alternative": "副問い合わせからNULLを除去する。左側のidは非NULL。"
  },
  {
    "id": "case-v10-5",
    "group": "SQL不具合",
    "title": "平均単価の重み",
    "context": "500円の商品を2個、800円の商品を1個販売した。",
    "prompt": "AVG(unit_price)と数量重み付き平均の違いを求め、後者の式を示せ。",
    "answer": "明細平均650円。数量重み付き平均は600円。1.0 * SUM(qty*unit_price) / NULLIF(SUM(qty),0)",
    "rubric": "分母を明細数ではなく総数量とし、整数除算を避ける。",
    "alternative": "PostgreSQLではSUMの結果をnumericに変換してもよい。"
  },
  {
    "id": "case-v10-6",
    "group": "SQL性能",
    "title": "日付列に関数をかけた検索",
    "context": "PostgreSQLでorder_timeはtimestamp without time zone。通常のB-tree索引がある。",
    "prompt": "WHERE CAST(order_time AS date)=DATE '2026-12-06' を範囲述語に変更せよ。",
    "answer": "WHERE order_time >= TIMESTAMP '2026-12-06 00:00:00' AND order_time < TIMESTAMP '2026-12-07 00:00:00'",
    "rubric": "型、境界の包含・除外、索引列をそのまま比較する理由を書く。",
    "alternative": "別解として同じ式の式索引を提案し、更新コストも記載できる。"
  },
  {
    "id": "case-v10-7",
    "group": "DDL",
    "title": "任意の複合参照",
    "context": "郵送先は国コードと番号が両方NULLか両方非NULLで親に存在する。",
    "prompt": "PostgreSQLで制約を示せ。",
    "answer": "FOREIGN KEY (country_code, address_no) REFERENCES address (country_code, address_no) MATCH FULL",
    "rubric": "全NULLを許し、混在と親が存在しない組を拒む。",
    "alternative": "MATCH SIMPLEの外部キーと、両列のIS NULL結果が等しいことを表すCHECKを併用する。"
  },
  {
    "id": "case-v10-8",
    "group": "権限",
    "title": "新規表を含む読取り権限",
    "context": "posスキーマの現行表と、owner_roleが今後同スキーマに作る表をreporterに読ませる。",
    "prompt": "PostgreSQLのGRANTとデフォルト権限を記述せよ。",
    "answer": "GRANT USAGE ON SCHEMA pos TO reporter; GRANT SELECT ON ALL TABLES IN SCHEMA pos TO reporter; ALTER DEFAULT PRIVILEGES FOR ROLE owner_role IN SCHEMA pos GRANT SELECT ON TABLES TO reporter;",
    "rubric": "スキーマ、現行表、作成者と将来表を分けて指定する。権限を付与できる実行者を仮定する。",
    "alternative": "新規テーブルの作成時に配備手順が個別GRANTする設計も可。"
  },
  {
    "id": "case-v10-9",
    "group": "権限",
    "title": "店舗をまたぐ更新の制御",
    "context": "担当者は自店舗の行だけ読み、更新後も自店舗に留まる。実行ロールと店舗のマッピングは信頼できる。",
    "prompt": "表への権限とRLSの条件を説明せよ。",
    "answer": "SELECTと必要なUPDATEを付与しRLSを有効化。既存行のshop_idはUSING、新しいshop_idはWITH CHECKで担当店舗に制限する。",
    "rubric": "表権限、既存行、新行の三点を述べる。",
    "alternative": "店舗列にUPDATEを与えず、行をRLSで絞る設計も可。"
  },
  {
    "id": "case-v10-10",
    "group": "関数従属性",
    "title": "価格が版付きになるとき",
    "context": "商品には複数の価格版がある。同じ商品・開始日に有効単価は一つ。商品名は商品コードで一意。",
    "prompt": "商品コード、商品名、開始日、単価の関数従属性と候補キーを書け。",
    "answer": "(商品コード,開始日)→単価、商品コード→商品名。候補キーは(商品コード,開始日)。",
    "rubric": "名前と価格で決定項を区別し、開始日単独では商品を決めないことを示す。",
    "alternative": "業務上同値なら商品IDを商品コードの代わりにする。"
  },
  {
    "id": "case-v10-11",
    "group": "候補キー",
    "title": "大きさの異なる候補キー",
    "context": "R(A,B,C,D)、F={A→BC, BC→A, C→D}のみを仮定する。",
    "prompt": "候補キーをすべて挙げ、閉包と極小性を説明せよ。",
    "answer": "AとBC。AからBCを得てCからD、BCからAとD。B単独の閉包はB、C単独はCD。Aを含まずAを得るにはBとCが必要。",
    "rubric": "二つの閉包、BCの極小性、他にない理由を示す。",
    "alternative": "求める集合の順番は問わない。"
  },
  {
    "id": "case-v10-12",
    "group": "正規化",
    "title": "従属性が保存されないBCNF分解",
    "context": "R(A,B,C)のFDがAB→CとC→B。",
    "prompt": "BCとACに分解したときの無損失性と従属性保存を判定せよ。",
    "answer": "共通属性CがBCを決定するので無損失。BCではC→Bが検査できるが、局所従属性からAB→Cを導けず保存されない。",
    "rubric": "二性質を独立に判断し、ABの局所従属性による閉包がCを含まないと説明する。",
    "alternative": "分解後の局所制約だけでは同一ABに二つのCが成立する具体例も可。"
  },
  {
    "id": "case-v10-13",
    "group": "ER図読取り",
    "title": "会員と来店記録",
    "context": "一件の来店は会員未特定でも記録できる。会員には何回でも来店がある。",
    "prompt": "図の両端の多重度を文章にし、外部キーの方向とNULL可否を答えよ。",
    "answer": "会員1人に来店0..*件、来店1件に会員0..1人。来店.member_idは会員.member_idへのNULL可の外部キー。",
    "rubric": "多重度を両方向から言い換え、FKを来店側に置く。",
    "alternative": "他の値で未特定を表さず、来店と会員の任意関連を別表に分けてもよい。"
  },
  {
    "id": "case-v10-14",
    "group": "ER図設計",
    "title": "受取場所を決済後に割り当てる",
    "context": "注文は店舗受取か配送のどちらか一方。店舗受取には決済後に受取店舗を割り当てる。配送は住所を必須とする。",
    "prompt": "エンティティ、キー、外部キー、多重度を記入し、排他と割当時点の制約を説明せよ。",
    "answer": "注文に種別を保持し、店舗受取と配送を注文IDをPK兼FKとして分離。店舗受取の店舗IDは割当前NULL、配送の住所は必須。注文の種別とサブタイプが排他かつ完全になるよう確定処理で保証。",
    "rubric": "識別子、多重度、排他・完全性、割当前NULL、住所必須を評価する。",
    "alternative": "単一表に種別を置き、列間CHECKと状態遷移で同じ要件を満たす。"
  },
  {
    "id": "case-v10-15",
    "group": "設計変更",
    "title": "複数回返品を受け付ける",
    "context": "一つの販売明細から分割返品が複数回できる。返品合計数量は元の販売数量以下。",
    "prompt": "返品のキーと元明細参照、並行返品時の制約方法を記述せよ。",
    "answer": "返品IDと返品明細番号で返品を識別し、元販売IDと元明細番号の複合FKを持つ。元明細をロックして既返品数量を検査するか、元明細の残数量を同一トランザクションで原子的に減らす。",
    "rubric": "複数返品を許すキー、元明細粒度の参照、同時実行下の数量制約を含める。",
    "alternative": "直列化失敗時の再実行を伴うSERIALIZABLEも可。"
  },
  {
    "id": "case-v10-16",
    "group": "同時実行",
    "title": "READ COMMITTEDでの再読取り",
    "context": "PostgreSQLで在庫10。T1がSELECT→T2が在庫を7にUPDATEしてCOMMIT→T1が同じSELECT。",
    "prompt": "T1がREAD COMMITTEDのときの結果と理由を記せ。",
    "answer": "最初は10、次は7。別々のSELECTは文ごとのスナップショットを用いる。",
    "rubric": "T2のコミット順序と文単位の可視性の根拠を示す。",
    "alternative": "同じ現象をノンリピータブルリードとも表現できる。"
  },
  {
    "id": "case-v10-17",
    "group": "同時実行",
    "title": "行ロックの順序",
    "context": "T1は商品Aをロックして商品Bを待ち、T2はBをロックしてAを待つ。",
    "prompt": "待ち関係と、順序による予防策を示せ。",
    "answer": "T1→T2、T2→T1の循環。全処理で商品ID昇順にロック取得する。デッドロックで中断された場合は、原因となったトランザクションをロールバックし、安全に再試行できる設計で全体をやり直す。",
    "rubric": "待ちグラフの循環、関係する全処理で同じ順序、異常時の再実行を示す。",
    "alternative": "必要なロックを同じ順序で取得する別の全順序でもよい。"
  },
  {
    "id": "case-v10-18",
    "group": "障害回復",
    "title": "ログ欠損と復元可能時点",
    "context": "0時の物理バックアップがある。WALは9時まで連続、その後の一部区間が欠損し12時以降は保存されている。",
    "prompt": "13時へ直接PITRできるか。可能な調査・復旧策を述べよ。",
    "answer": "欠損区間を飛ばした再生はできない。別コピーから欠損WALを回収するか、対象時刻以前のより新しい独立したベースバックアップと連続WALを探す。",
    "rubric": "連続性、欠損区間前の到達点、代替取得経路を説明。",
    "alternative": "欠損前に復元して別の業務記録で差分を再入力する計画も検討できる。"
  },
  {
    "id": "case-v10-19",
    "group": "総合",
    "title": "POS売上と基幹への再送",
    "context": "店舗で売上ヘッダ・明細を確定する。支払は複数手段に分かれる。基幹送信は一日に複数回行い、応答前後の切断で再送される。基幹は同じ売上の二重計上をしてはならない。",
    "prompt": "①明細・支払の粒度とキー ②店舗別の売上額と支払額を照合する方法 ③送信と受信の確定手順 ④障害後の再送と照合を記述せよ。",
    "answer": "①明細は売上ID+明細番号、支払は売上ID+支払番号。②両表を売上単位で個別集計して売上に結合し、店舗へ集計。③売上と送信イベントを同一TXで確定し、受信側でイベントIDの一意制約と基幹計上を同一TXで確定する。④未送信または応答不明を同一イベントIDで再送し、売上・支払件数と金額を照合する。",
    "rubric": "粒度、増幅回避、確定の原子性、再送の冪等性、照合条件を個別評価する。",
    "alternative": "ファイル連携でも、明細を識別する業務キーと版を用い、受領登録と適用を原子的に扱えば可。"
  },
  {
    "id": "case-v10-20",
    "group": "総合",
    "title": "予約枠の過剰販売と分析",
    "context": "店舗は時間帯ごとに販売可能な予約枠を持つ。予約は成立後に取消可能で、同時予約もある。分析基盤では店舗が後日別地域へ移っても予約成立時の地域別件数を得たい。",
    "prompt": "①予約枠と予約の設計 ②定員超過を防ぐ処理 ③取消再送への対策 ④地域別集計の履歴モデルを示せ。",
    "answer": "①店舗・時間帯で枠を識別し予約が枠を参照。②枠行をロックし有効予約数を検査、または残数を条件付きUPDATEし予約を同時確定。③取消イベントの一意性または予約状態の条件付き更新で残数加算を一回にする。④地域を店舗ディメンションの版で管理し、予約事実に成立時の版キーを保持。",
    "rubric": "枠と予約の粒度、同時実行対策、二重取消防止、集計履歴を評価する。",
    "alternative": "予約時点の地域コードを業務事実として保存する設計も可。"
  }
];

const legacyCaseGrading = {
  "0": [
    "3点。全行数3、非NULLの件数2、非NULL合計300を各1点。",
    "表の値を行ごとに分類し、COUNT(*)には3行、残る二つの集約には金額100と200の行を渡すと説明してもよい。"
  ],
  "1": [
    "3点。顧客1の行と顧客2の行がともに返ること、各件数2と0、NULL補完行の右列を数えない説明を各1点。",
    "右側の実在行を識別する非NULLの注文IDがあればCOUNT(o.id)でも同じ結果になる。"
  ],
  "2": [
    "2点。DISTINCT指定とcustomer_id列の指定を各1点。NULLは件数から除外される。",
    "先に商品IDと非NULLの顧客IDをSELECT DISTINCTし、その結果を商品IDでGROUP BYして数える方法も可。NULLしかない商品の行を残す必要がある場合は商品一覧との外部結合が必要。"
  ],
  "3": [
    "3点。顧客を抽出対象にする、注文との顧客ID一致を指定する、不在を判定する、を各1点。",
    "顧客IDが非NULLなら、右側のNULLを除くNOT INも可。注文の非NULLキーを使ったLEFT JOINとIS NULLでもよい。"
  ],
  "4": [
    "3点。RANKが1,1,3、DENSE_RANKが1,1,2、差が同順位の後に出る理由を各1点。",
    "各得点行に二つの順位を併記した表でもよい。"
  ],
  "5": [
    "3点。返品を識別する式、返品時にamountを加算、その他の行を0とする、を各1点。",
    "PostgreSQLではCOALESCE(SUM(amount) FILTER (WHERE type='return'),0)でもよい。店舗に集約対象行があることを前提とする。"
  ],
  "6": [
    "3点。商品表、注文明細の正しいキー、商品名の部分関数従属の除去を各1点。",
    "関係名やキー表記は任意。商品IDを商品表への外部キーとして示してもよい。"
  ],
  "7": [
    "3点。社員と部門の分離、各関係の主キー、部門IDを介する従属の説明を各1点。",
    "社員の部門IDを外部キーとして記載したDDL形式でもよい。"
  ],
  "8": [
    "3点。学生・科目を参照する二つの外部キー、組に対する一意性、履修日の保持を各1点。",
    "履修IDを主キーとして追加しても、学生IDと科目IDの組にUNIQUEがあれば業務上の一意性を満たす。"
  ],
  "9": [
    "3点。注文に対応する値を保存、粒度を明細単位とする、マスタ改定で金額が変わらない理由を各1点。",
    "訂正不可の価格版を用意し、注文明細から当時の版を不変の識別子で参照してもよい。"
  ],
  "10": [
    "4点。6行への増幅、金額の過大集計、二表を別々に集計、注文IDの粒度で結合を各1点。",
    "各金額を相関副問い合わせで注文ごとにスカラー集計する方法でも可。SUM(DISTINCT 金額)では同額の現実の複数行を落とすので不可。"
  ],
  "11": [
    "3点。競合が起こる時点、一意制約、違反時の業務処理を各1点。",
    "一意制約を使ったINSERT … ON CONFLICT DO NOTHINGと挿入件数による分岐も可。既存情報を上書きする要件は設問にない。"
  ],
  "12": [
    "4点。更新消失の特定、同一文での現在値減算、在庫不足条件、更新件数を各1点。",
    "行をFOR UPDATEでロックし、最新値と不足を確認して保存する場合も同じトランザクション内なら可。"
  ],
  "13": [
    "4点。物理ベースバックアップ、連続ログ、誤削除コミットの直前で停止、復旧先で整合性照合を各1点。",
    "削除トランザクションのXIDを特定できるなら、対象を含めないリカバリ設定を明示してもよい。"
  ]
};

const additionalCases = [
  {
    "id": "case-v11-1",
    "group": "SQL不具合",
    "title": "NULLとDEFAULTの取込差",
    "context": "明細取込のstatus列はNOT NULL DEFAULT 'new'。一つの取込経路は未入力列を省略し、もう一つはNULLを明示して挿入する。",
    "prompt": "それぞれ何が保存されるか。仕様をそろえるにはどこを変更するか。",
    "answer": "列を省略した経路ではnewが保存され、明示NULL経路は制約違反。入力欠損をnewと定義するなら、両経路で列を省略するかSQLでDEFAULTを指定する。",
    "rubric": "既定値と明示NULLの違い、欠損の業務定義、変更する呼出経路の三点。",
    "alternative": "取込前に欠損を業務値newへ正規化する。DBの既定値と二重管理になる場合はテストで同期を維持する。"
  },
  {
    "id": "case-v11-2",
    "group": "SQL記述",
    "title": "現在残数と更新結果を返す",
    "context": "stock(id,qty)に(id=1,qty=4)がある。要求数量qは正の整数。過剰販売を避けたい。",
    "prompt": "PostgreSQLで在庫を条件付きに減らして残数を取得し、成功と売切れを判定する文を示せ。",
    "answer": "UPDATE stock SET qty=qty-$1 WHERE id=$2 AND qty>=$1 RETURNING id,qty; 結果1行を更新成功、0行を在庫不足または対象なしとして処理する。",
    "rubric": "減算をDB内で実行、数量条件、バインド値、0行の扱い、コミット後の確定を確認。",
    "alternative": "ロックを使い同一トランザクションで現在値を再確認してから更新してもよい。"
  },
  {
    "id": "case-v11-3",
    "group": "SQL性能",
    "title": "複合索引の混在順",
    "context": "ordersにshop_id、ordered_on、idがある。全店舗の結果をshop_id昇順、各店舗内を日付・IDの降順で取得する。",
    "prompt": "候補索引と実測で確認する項目を書け。",
    "answer": "CREATE INDEX ON orders (shop_id ASC, ordered_on DESC, id DESC); EXPLAIN ANALYZEでSortの有無、計画の入出力行数、応答時間を現実のデータ分布で比較する。",
    "rubric": "三列の方向、IDが同日の順序を安定化する理由、索引採用を実測で確認する点。",
    "alternative": "三方向すべてを逆に定義し、逆方向の索引走査を利用できる場合も可。"
  },
  {
    "id": "case-v11-4",
    "group": "DDL",
    "title": "既存の孤立行を残した外部キー導入",
    "context": "ordersの一部に顧客のない旧データがある。新規データに孤立が増えることを防ぎ、その後過去データを訂正する。",
    "prompt": "PostgreSQLで既存行を段階的に検証する手順を書け。",
    "answer": "ALTER TABLE orders ADD CONSTRAINT orders_customer_fk FOREIGN KEY(customer_id) REFERENCES customer(id) NOT VALID; 旧来の孤立行を照合し業務規則に基づき補正。その後ALTER TABLE orders VALIDATE CONSTRAINT orders_customer_fk;",
    "rubric": "新規・既存の差、業務で承認した補正、検証実行の順序を評価する。",
    "alternative": "停止可能なら全件を修正・検査してから通常の制約追加を実行する方法も可。"
  },
  {
    "id": "case-v11-5",
    "group": "権限",
    "title": "複数経路のSELECTを取り消す",
    "context": "reporterへSELECTが直接付与され、共通の閲覧ロールのメンバーでもある。PUBLICにもSELECTがある。",
    "prompt": "reporterの読取りを停止するために調べる経路と、他ロールへの影響を抑える進め方を述べよ。",
    "answer": "直接付与、閲覧ロールの継承・SET ROLE、PUBLIC、所有者などの特権を確認し、reporterから直接権限と不要なメンバーシップを外す。PUBLICからは取り消し、必要な他ロールへ対象権限を再付与して利用ロールで確認する。",
    "rubric": "直接・ロール・PUBLICの経路、他利用者への影響、実際の接続ロールでの検証。",
    "alternative": "対象データを分離したビューとロールへ権限設計を変更し、元表の広い権限を廃止してもよい。"
  },
  {
    "id": "case-v11-6",
    "group": "設計",
    "title": "複数軸のサブタイプと制約",
    "context": "配送便は冷蔵・常温のどちらかで、別の軸で自社便・委託便のどちらかである。冷蔵だけに温度上限、委託だけに業者IDがある。",
    "prompt": "二軸のモデルと、禁止する事例を二つ示せ。",
    "answer": "配送便に温度区分と運行主体区分を独立させ、冷蔵明細と委託明細を各1対0..1で持つ。冷蔵なのに温度上限がない、委託なのに業者なし、を拒否する。冷蔵・委託の同時成立は許す。",
    "rubric": "分類軸の独立、識別の共有、各軸の条件と許される組を示す。",
    "alternative": "単一表の二つの種別と対応する列間CHECKでもよい。NULLがUNKNOWNで通過しない条件を明記する。"
  },
  {
    "id": "case-v11-7",
    "group": "同時実行",
    "title": "ワーカーによる未処理行取得",
    "context": "ジョブは並行ワーカーで処理する。処理開始の状態更新は短時間に完了するが、外部処理の途中でワーカーが停止する可能性がある。",
    "prompt": "DBで二重取得を防ぐ方式と、途中停止の再実行条件を示せ。",
    "answer": "FOR UPDATE SKIP LOCKEDで候補を取得し、同一トランザクションで処理中と貸出期限をセット。外部処理後に処理済みへ変更する。期限切れの再取得を許し、外部側もジョブIDで二重適用を防ぐ。",
    "rubric": "候補選択と状態更新の原子性、期限切れ条件、再試行時の副作用対策。",
    "alternative": "条件付きUPDATEを一つの文で行って成功件数で取得を確認してもよい。"
  },
  {
    "id": "case-v11-8",
    "group": "障害回復",
    "title": "旧DBへ切戻す差分",
    "context": "新DBへ切替後に12店舗の売上が入り、遅延障害を検出した。移行後に外部連携も数件成功している。旧DBは切替時のスナップショットから再開できる。",
    "prompt": "データ損失と外部連携の二重送信を抑える切戻し手順を順に書け。",
    "answer": "新規受付を止める。旧DBの最終反映位置と新DBの確定位置を記録し、間の売上・返品・連携状態を業務キーで抽出。旧DBへ冪等に反映し店舗別件数・金額と送信済みIDを照合。差分を検証して再開する。",
    "rubric": "停止境界、差分、連携済み状態の移行または受信側の重複防止、照合、再開順序。",
    "alternative": "旧DBへ逆同期する仕組みがあるなら、適用位置と検証済みの差分を確認して切り戻してもよい。"
  }
];
