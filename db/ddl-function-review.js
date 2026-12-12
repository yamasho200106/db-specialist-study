/* DDLとSQL関数の教材・確認問題 */
const v18Lessons = [
  {
    "id": "db-513",
    "group": "定義・権限",
    "title": "CREATE TABLEの制約一覧とCONSTRAINT名",
    "priority": 5,
    "practical": 5,
    "goal": "列制約・表制約・初期値を読み分ける",
    "body": "NOT NULLは欠損禁止、CHECKは条件、UNIQUEは重複禁止、PRIMARY KEYは主識別子、FOREIGN KEYは参照整合性、EXCLUDEは指定した演算子の組による行間の排除を表す。CONSTRAINTは制約に名前を付けるキーワード。DEFAULTは省略時の値、IDENTITYは採番、GENERATED列は導出値であり、入力の妥当性を判定する制約と役割が違う。",
    "example": "CREATE TABLE ddl_item (\n  store_id int NOT NULL,\n  item_code text NOT NULL,\n  qty int DEFAULT 0 NOT NULL,\n  CONSTRAINT ddl_item_pk PRIMARY KEY (store_id, item_code),\n  CONSTRAINT ddl_item_qty_check CHECK (qty >= 0)\n);\nINSERT INTO ddl_item (store_id,item_code) VALUES (1,'A');\nSELECT * FROM ddl_item;",
    "result": "1行 (1, A, 0)。同じ店舗と商品コードの組を再登録すると ddl_item_pk 違反。qty=-1 は ddl_item_qty_check 違反。",
    "tip": "PostgreSQL 16でNOT NULLを指定するのは列定義。複合PKや複合FKは表制約で記述する。制約名を決めると障害調査やALTER TABLEがしやすい。",
    "source": "v18_create",
    "syllabus": "4-3"
  },
  {
    "id": "db-514",
    "group": "定義・権限",
    "title": "NOT NULL・DEFAULT・CHECKとUNKNOWN",
    "priority": 5,
    "practical": 5,
    "goal": "省略、DEFAULT、明示NULL、範囲外の違いを判断する",
    "body": "NOT NULLはNULLそのものを拒否する。DEFAULTは列省略またはDEFAULT指定時に採用される。通常のCHECKは式がFALSEのときだけ拒否するため、NULLが原因でUNKNOWNになった行はCHECKだけでは止まらない。",
    "example": "CREATE TABLE ddl_qty (id int PRIMARY KEY, qty int DEFAULT 0 CHECK(qty >= 0));\nINSERT INTO ddl_qty(id) VALUES (1);\nINSERT INTO ddl_qty VALUES (2,NULL);\nSELECT * FROM ddl_qty ORDER BY id;",
    "result": "結果は (1,0)、(2,NULL)。qty=-1 のINSERTはCHECK違反。qtyへNOT NULLも定義すると明示NULLのINSERTも違反。",
    "tip": "明示NULLをDEFAULTに置換する仕組みとは異なる。NOT NULLを後付けする前に既存NULLをどう処理するか決める。",
    "source": "v18_constraints",
    "syllabus": "4-3"
  },
  {
    "id": "db-515",
    "group": "定義・権限",
    "title": "主キー・候補キー・複合UNIQUE",
    "priority": 5,
    "practical": 5,
    "goal": "どの組を一意にするか定義する",
    "body": "PRIMARY KEYは表に一つまで定義でき、構成列すべてがNOT NULLになる。一つの主キーに複数列を含められる。別候補キーはUNIQUEと必要なNOT NULLで表す。通常のUNIQUEはPostgreSQLではNULLを相異なる扱いにする。",
    "example": "CREATE TABLE ddl_line (order_id int, line_no int, detail_token text NOT NULL UNIQUE,\n  CONSTRAINT ddl_line_pk PRIMARY KEY(order_id,line_no));\nINSERT INTO ddl_line VALUES (1,1,'A'),(2,1,'B');",
    "result": "同じ行番号1が注文1と2にあっても成功。(1,1,'C') は主キー違反、(1,2,'A') はトークンのUNIQUE違反。",
    "tip": "複合UNIQUE(list_a,list_b)は組を制限する。AとBそれぞれにUNIQUEを付けると意味が変わる。",
    "source": "v18_constraints",
    "syllabus": "4-3"
  },
  {
    "id": "db-516",
    "group": "定義・権限",
    "title": "FOREIGN KEYと5つの参照動作",
    "priority": 5,
    "practical": 5,
    "goal": "親行のDELETEと参照キーのUPDATEで子行に何が起こるか比較する",
    "body": "NO ACTIONは既定値で、検査時に参照違反があれば拒否する。RESTRICTは参照されている親の変更をその場で止める。CASCADEはDELETEなら子行を削除、UPDATEなら子の参照値も更新する。SET NULLは子の参照列をNULLへ、SET DEFAULTは既定値へ変える。他の制約は適用されたまま。",
    "example": "CREATE TABLE ddl_parent (id int PRIMARY KEY);\nCREATE TABLE ddl_child (id int PRIMARY KEY, pid int DEFAULT 0,\n  CONSTRAINT ddl_child_fk FOREIGN KEY (pid) REFERENCES ddl_parent(id)\n  ON DELETE SET DEFAULT ON UPDATE CASCADE);\nINSERT INTO ddl_parent VALUES (0),(1);\nINSERT INTO ddl_child VALUES (10,1);\nUPDATE ddl_parent SET id=2 WHERE id=1;\nDELETE FROM ddl_parent WHERE id=2;\nSELECT * FROM ddl_child;",
    "result": "子のpidは1→2→0。最終結果は (10,0)。親ID0がなければSET DEFAULT後にFK違反。SET NULLとNOT NULLを組み合わせた対象行は、親削除時にNOT NULL違反となる。",
    "tip": "結合で行が見つからない動きと、FKが書込みを拒否する動きを区別する。CASCADEの連鎖や監査上必要な子の保持を設計時に確認する。",
    "source": "v18_constraints",
    "syllabus": "4-3"
  },
  {
    "id": "db-517",
    "group": "定義・権限",
    "title": "NO ACTIONとRESTRICTをトランザクションで比較",
    "priority": 5,
    "practical": 5,
    "goal": "一時的な不整合をコミットまでに直せる条件を説明する",
    "body": "既定のNO ACTIONも、制約を遅延可能にしなければ通常は文の終了時に違反となる。DEFERRABLE INITIALLY DEFERREDのNO ACTIONなら、親削除と子の修復の間だけ不整合でもコミットまでに直せる。RESTRICTの親側動作は遅延できない。",
    "example": "CREATE TABLE df_parent(id int PRIMARY KEY);\nCREATE TABLE df_child(pid int, CONSTRAINT df_fk FOREIGN KEY(pid)\n  REFERENCES df_parent(id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED);\nINSERT INTO df_parent VALUES (1);\nINSERT INTO df_child VALUES (1);\nBEGIN;\nDELETE FROM df_parent WHERE id=1;\nDELETE FROM df_child WHERE pid=1;\nCOMMIT;",
    "result": "この順序でコミット成功。子を残してCOMMITすると失敗。ON DELETE RESTRICTに置き換えると最初のDELETEで失敗。",
    "tip": "INITIALLY IMMEDIATEのDEFERRABLE制約は必要な取引でSET CONSTRAINTS 制約名 DEFERREDを指定できる。IMMEDIATEに戻すと保留済みの違反も検査する。",
    "source": "v18_constraints",
    "syllabus": "4-3"
  },
  {
    "id": "db-518",
    "group": "定義・権限",
    "title": "複合外部キー・MATCH SIMPLEとMATCH FULL",
    "priority": 5,
    "practical": 4,
    "goal": "NULLを含む複合参照の検査条件を説明する",
    "body": "参照元と参照先の列は指定順に対応する。MATCH SIMPLEは既定で、参照元のどれかがNULLなら照合不要。MATCH FULLはすべてNULLか、すべて非NULLで親が存在する場合を許す。親を必須にするなら各列にNOT NULLを追加する。",
    "example": "CREATE TABLE mf_parent(store int, code text, PRIMARY KEY(store,code));\nCREATE TABLE mf_child(store int, code text,\n  FOREIGN KEY(store,code) REFERENCES mf_parent(store,code) MATCH FULL);\nINSERT INTO mf_parent VALUES (1,'A');\nINSERT INTO mf_child VALUES (1,'A'),(NULL,NULL);",
    "result": "2行は成功。(1,NULL)はMATCH FULL違反、(2,'A')は参照先なし。MATCH SIMPLEなら(1,NULL)は照合を省略する。",
    "tip": "SQLiteではMATCH FULLをPostgreSQLと同等に検証できない。PostgreSQLの参照元索引はFK宣言だけでは自動作成されない。",
    "source": "v18_constraints",
    "syllabus": "4-3"
  },
  {
    "id": "db-519",
    "group": "定義・権限",
    "title": "CREATE DOMAINで値の規則を再利用する",
    "priority": 4,
    "practical": 4,
    "goal": "複数表へ共通の値域を適用する",
    "body": "DOMAINは基になる型に共通の制約や既定値を付けた名前付き型。CHECKのVALUEは検査対象の値。DOMAINで値の形式を定義し、入力必須かどうかは使用する列でNOT NULLにするのが扱いやすい。",
    "example": "CREATE DOMAIN member_code AS text\n  CONSTRAINT member_code_format CHECK (VALUE ~ '^[0-9]{9}$');\nCREATE TABLE ddl_member (id int PRIMARY KEY, code member_code NOT NULL);\nINSERT INTO ddl_member VALUES (1,'001234567');\nSELECT code FROM ddl_member;",
    "result": "001234567が文字列として保存される。123や全角数字はDOMAINのCHECK違反、NULLは列のNOT NULL違反。",
    "tip": "DOMAINのCHECKもNULLでUNKNOWNなら通る。DOMAINは表の全行や他表との参照を保証する仕組みとは異なる。SQLiteにCREATE DOMAINはない。",
    "source": "v18_domain",
    "syllabus": "4-3"
  },
  {
    "id": "db-520",
    "group": "定義・権限",
    "title": "標準SQLのASSERTIONとPostgreSQLでの代替",
    "priority": 4,
    "practical": 3,
    "goal": "複数行や複数表の不変条件と列・行制約を区別する",
    "body": "ASSERTIONは標準SQLの機能で、表の列に付ける制約より広い範囲の条件を名前付きで宣言できる。PostgreSQL 16にはCREATE ASSERTIONの実装がない。PostgreSQLのCHECKに他表を参照する副問い合わせを直接書く方法も使えない。",
    "example": "-- 標準SQLの概念例。PostgreSQL 16・SQLiteでは実行不可\nCREATE ASSERTION capacity_ok CHECK (NOT EXISTS (\n  SELECT 1 FROM session s\n  WHERE (SELECT COUNT(*) FROM booking b WHERE b.session_id=s.id) > s.capacity\n));",
    "result": "予約数が定員を超える状態を拒否するという宣言。PostgreSQL 16では未対応機能としてエラー（SQLSTATE 0A000）が返る。",
    "tip": "行間制約はUNIQUE・外部キー・排他制約で表せるか先に検討する。集計制約でトリガー等を選ぶ場合は、予約登録・取消と定員変更の両経路、同時更新時の競合制御を設計する。",
    "source": "v18_assertion",
    "syllabus": "4-3"
  },
  {
    "id": "db-521",
    "group": "定義・権限",
    "title": "CREATE SEQUENCEとnextval・currval・setval",
    "priority": 4,
    "practical": 5,
    "goal": "独立した採番器の生成値・現在値・再設定を説明する",
    "body": "CREATE SEQUENCEは採番用の別オブジェクトを作る。nextvalは次値を取得して進め、currvalは通常は同じ接続でそのSEQUENCEのnextvalが最後に返した値（setvalの第3引数trueでも設定される）。setvalの第3引数falseは次のnextvalが指定値を返す設定。trueなら次回はそこから増分進む。",
    "example": "CREATE SEQUENCE ddl_slip_seq AS bigint START WITH 100 INCREMENT BY 10 NO CYCLE;\nCREATE TABLE ddl_slip(id bigint DEFAULT nextval('ddl_slip_seq') PRIMARY KEY);\nINSERT INTO ddl_slip DEFAULT VALUES RETURNING id;\nSELECT currval('ddl_slip_seq');\nSELECT setval('ddl_slip_seq',500,false);\nSELECT nextval('ddl_slip_seq');",
    "result": "順に100、100、500、500。次のnextvalは510。ロールバックした値も通常は再利用されず欠番が出る。",
    "tip": "currvalは別の接続の最新値を返さない。採番はUNIQUEの代替ではない。設定値の再調整では既存の最大IDと同時書込みを考慮する。",
    "source": "v18_sequence",
    "syllabus": "4-3"
  },
  {
    "id": "db-522",
    "group": "定義・権限",
    "title": "IDENTITY・SEQUENCEのDEFAULT・生成列の使い分け",
    "priority": 4,
    "practical": 5,
    "goal": "採番される値と再計算される列を区別する",
    "body": "GENERATED ALWAYS AS IDENTITYは通常の明示代入を拒否し、BY DEFAULTは明示した値を採用する。独立SEQUENCEを列のDEFAULTで使う方法もある。GENERATED ALWAYS AS (式) STOREDは採番ではなく他列から値を計算する。PostgreSQL 16は保存型の生成列。",
    "example": "CREATE TABLE ddl_generated (\n  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,\n  qty int NOT NULL, price int NOT NULL,\n  total int GENERATED ALWAYS AS (qty*price) STORED\n);\nINSERT INTO ddl_generated(qty,price) VALUES (2,500) RETURNING id,total;\nUPDATE ddl_generated SET qty=3 WHERE id=1 RETURNING total;",
    "result": "新規表で (1,1000)、更新後1500。明示IDが必要な移行ではALWAYSの列にOVERRIDING SYSTEM VALUEを検討する。",
    "tip": "BY DEFAULTで明示IDを入れてもシーケンスが追従するとは限らない。生成列への任意値代入と式を再評価させる操作を混同しない。",
    "source": "v18_create",
    "syllabus": "4-3"
  },
  {
    "id": "db-523",
    "group": "定義・権限",
    "title": "EXCLUDEで同じ設備の予約重複を拒否する",
    "priority": 3,
    "practical": 4,
    "goal": "等価の重複禁止と範囲の重なり禁止を区別する",
    "body": "EXCLUDEは行の組に対し、指定した演算子の比較がすべて真になる組を拒否する。範囲演算子&&は重なりを判定するので、開始時刻が異なっても重複予約を防げる。",
    "example": "CREATE TABLE ddl_slot (period tsrange NOT NULL,\n  CONSTRAINT ddl_slot_overlap EXCLUDE USING gist (period WITH &&));\nINSERT INTO ddl_slot VALUES ('[2026-12-01 10:00,2026-12-01 11:00)');\nINSERT INTO ddl_slot VALUES ('[2026-12-01 11:00,2026-12-01 12:00)');",
    "result": "両方成功。10:30〜11:30の追加は重複違反。半開区間なので11:00に接するだけなら重ならない。",
    "tip": "部屋IDが一致する場合だけ重複を禁止する設計では (room_id WITH =, period WITH &&) を使う。その型のGiST等価比較に必要ならbtree_gistを導入する。",
    "source": "v18_range",
    "syllabus": "4-3"
  },
  {
    "id": "db-524",
    "group": "定義・権限",
    "title": "ALTER TABLEで外部キーを段階導入する",
    "priority": 3,
    "practical": 5,
    "goal": "既存違反を洗い出しながら今後の書込みを守る",
    "body": "既存表へ普通にFKを追加すると既存データも検査する。PostgreSQLではNOT VALIDで初回の全件検査を延期して追加後の変更をチェックし、残存する違反を解消してからVALIDATE CONSTRAINTを実行できる。",
    "example": "CREATE TABLE av_parent(id int PRIMARY KEY);\nCREATE TABLE av_child(pid int);\nINSERT INTO av_child VALUES (99);\nALTER TABLE av_child ADD CONSTRAINT av_fk FOREIGN KEY(pid) REFERENCES av_parent(id) NOT VALID;\nINSERT INTO av_parent VALUES (99);\nALTER TABLE av_child VALIDATE CONSTRAINT av_fk;",
    "result": "既存の参照先99がないまま制約を登録できる。修復してから検証すると成功。修復前のVALIDATEや、新規の孤児行追加は失敗。",
    "tip": "NOT VALIDを既存行の修正不要という意味で使わない。変更手順には違反行の調査・修復・最終検証を残す。",
    "source": "v18_alter",
    "syllabus": "4-3"
  },
  {
    "id": "db-525",
    "group": "定義・権限",
    "title": "CASCADE・SET NULL・RESTRICTを同じ親で試す",
    "priority": 4,
    "practical": 5,
    "goal": "削除の連鎖・関連解除・削除拒否を結果で比較する",
    "body": "子が親なしでは存在できない明細ならCASCADE、親との関連だけを外して子を残すならNULL許容のSET NULL、履歴の親削除を止めるならRESTRICTなどを選ぶ。制約は子の定義に書く。",
    "example": "CREATE TABLE da_parent(id int PRIMARY KEY);\nCREATE TABLE da_cascade(pid int REFERENCES da_parent(id) ON DELETE CASCADE);\nCREATE TABLE da_null(pid int REFERENCES da_parent(id) ON DELETE SET NULL);\nCREATE TABLE da_restrict(pid int REFERENCES da_parent(id) ON DELETE RESTRICT);\nINSERT INTO da_parent VALUES (1),(2);\nINSERT INTO da_cascade VALUES (1);\nINSERT INTO da_null VALUES (1);\nINSERT INTO da_restrict VALUES (2);\nDELETE FROM da_parent WHERE id=1;\nSELECT (SELECT count(*) FROM da_cascade), (SELECT pid FROM da_null);\n-- 次を別文で実行すると拒否される\n-- DELETE FROM da_parent WHERE id=2;",
    "result": "結果は0、NULL。親ID1のCASCADE側は0行、SET NULL側は1行残る。ID2の削除はRESTRICTで失敗し、親も子も残る。",
    "tip": "SET NULLはNULLを保存する。検索結果から除外されるかは後続のWHEREやJOIN次第。複合FKの部分SET NULLの列リストはPostgreSQL 16ではON DELETEのみ。",
    "source": "v18_constraints",
    "syllabus": "4-3"
  },
  {
    "id": "db-526",
    "group": "定義・権限",
    "title": "SEQUENCEの範囲・循環・所有関係",
    "priority": 3,
    "practical": 4,
    "goal": "START・INCREMENT・MINVALUE・MAXVALUE・CYCLEと列との関係を理解する",
    "body": "START WITHは開始値、INCREMENT BYは増分。MINVALUE・MAXVALUEは範囲。NO CYCLEは範囲を超えるとエラーで、CYCLEは範囲の反対側へ戻る。CACHEは値の事前割当て。OWNED BYで列と依存関係を結べる。",
    "example": "CREATE SEQUENCE cycle_demo START WITH 8 INCREMENT BY 2 MINVALUE 2 MAXVALUE 10 CYCLE;\nSELECT nextval('cycle_demo');\nSELECT nextval('cycle_demo');\nSELECT nextval('cycle_demo');",
    "result": "8、10、2の順。CYCLEをNO CYCLEに変えると3回目はエラー。",
    "tip": "一意IDには通常NO CYCLEと主キー等を組み合わせる。OWNED BYで結んだ列を削除すると、そのシーケンスも削除される。",
    "source": "v18_createSequence",
    "syllabus": "4-3"
  },
  {
    "id": "db-527",
    "group": "定義・権限",
    "title": "DOMAINの既定値と列側の上書き",
    "priority": 3,
    "practical": 4,
    "goal": "共通型の既定値と特定テーブルの列設定を区別する",
    "body": "DOMAINでDEFAULTを宣言すると、その型の列に個別のDEFAULTがない場合に使われる。列のDEFAULTはDOMAINのDEFAULTより優先され、その値もDOMAINのCHECKを満たす必要がある。",
    "example": "CREATE DOMAIN quantity_demo AS int DEFAULT 1 CHECK(VALUE >= 0);\nCREATE TABLE dd_a(q quantity_demo NOT NULL);\nCREATE TABLE dd_b(q quantity_demo DEFAULT 0 NOT NULL);\nINSERT INTO dd_a DEFAULT VALUES RETURNING q;\nINSERT INTO dd_b DEFAULT VALUES RETURNING q;",
    "result": "順に1、0。列の値域は両表とも0以上。明示NULLはどちらも列のNOT NULL違反。",
    "tip": "共通の形式・値域と、画面や業務ごとの初期値を分けて設計すると使い回しやすい。",
    "source": "v18_domain",
    "syllabus": "4-3"
  }
];
const v18FunctionExamples = {
  "db-503": {
    "example": "SELECT upper('pos'), lower('SKU'), position('01' IN 'AB01'), position('Z' IN 'AB01'), char_length('東京'), trim('  A  ');",
    "result": "POS、sku、3、0、2、A。",
    "tip": "POSITIONは一番目を1とし、未発見は0。出力結果にNULLが必要ならNULLIF(POSITION(...),0)。SQLiteで部分文字列の位置を取る場合はinstr(文字列,検索する語)。"
  },
  "db-397": {
    "example": "SELECT substring('春POS' FROM 2 FOR 2), char_length('春'), octet_length('春');",
    "result": "PO、1、3（UTF-8）。",
    "tip": "開始位置2はP。FOR 2は終端位置ではなく取り出す文字数。商品コードの文字数制限と転送時のバイト長制限を区別する。"
  },
  "db-398": {
    "example": "SELECT trim(BOTH FROM '  A B  '), trim(LEADING '0' FROM '00012'), trim(TRAILING '-' FROM 'A--');",
    "result": "A B、12、A。",
    "tip": "内部の空白は残る。会員番号の先頭ゼロが識別情報なら、LEADING 0で消してはいけない。"
  },
  "db-399": {
    "example": "SELECT 'A' || NULL::text, concat('A',NULL,'B'), concat_ws('-', 'A',NULL,'B'), concat_ws('-', 'A','','B');",
    "result": "NULL、AB、A-B、A--B。",
    "tip": "PostgreSQLのconcat系はNULL引数を飛ばすが、空文字は飛ばさない。NULLと空文字が同じ意味かを処理前に確かめる。"
  },
  "db-504": {
    "example": "SELECT abs(-5), mod(7,3), mod(-7,3), round(12.345::numeric,2), floor(-1.2), ceiling(-1.2), trunc(-1.29::numeric,1);",
    "result": "5、1、-1、12.35、-2、-1、-1.2。",
    "tip": "ROUNDの桁数指定例はnumeric。double precision版は丸め境界の扱いが異なり得る。MODの結果を常に0以上と決めつけない。"
  },
  "db-396": {
    "example": "SELECT floor(-3.2), trunc(-3.2), ceiling(-3.2), floor(3.2), trunc(3.2);",
    "result": "-4、-3、-3、3、3。",
    "tip": "FLOORは小さい方向、TRUNCは0の方向。正数だけで試すと両者を取り違えやすい。"
  },
  "db-505": {
    "example": "SELECT extract(month FROM DATE '2026-12-04'), DATE '2026-12-04'+7, DATE '2026-12-04'-DATE '2026-12-01', DATE '2026-12-04'+INTERVAL '2 hours';",
    "result": "12、2026-12-11、3、2026-12-04 02:00:00。",
    "tip": "日付差の日数とタイムスタンプ差のintervalを区別する。CURRENT_DATEはトランザクション開始時刻を基にしたセッション時間帯の日付。"
  },
  "db-78": {
    "example": "WITH t(at) AS (VALUES (TIMESTAMP '2026-12-31 23:59:59.999999'),(TIMESTAMP '2027-01-01 00:00')) SELECT at FROM t WHERE at >= TIMESTAMP '2026-12-01' AND at < TIMESTAMP '2027-01-01';",
    "result": "12月31日の行だけ返る。",
    "tip": "終了日を含むBETWEENで翌月初を渡すと、翌月初の行も拾う。23:59:59を上限にすると小数秒を落とす。"
  },
  "db-219": {
    "example": "SELECT (TIMESTAMPTZ '2026-01-01 16:00+00' AT TIME ZONE 'Asia/Tokyo')::date AS tokyo, (TIMESTAMPTZ '2026-01-01 16:00+00' AT TIME ZONE 'UTC')::date AS utc;",
    "result": "東京は2026-01-02、UTCは2026-01-01。",
    "tip": "同じ時点でも集計対象の営業日は時間帯で異なる。timestamptzをそのままdateへ変換するとセッション時間帯に依存する。"
  },
  "db-402": {
    "example": "SET TIME ZONE 'America/New_York';\nSELECT TIMESTAMPTZ '2026-03-07 12:00 America/New_York' + INTERVAL '1 day' AS local_day, TIMESTAMPTZ '2026-03-07 12:00 America/New_York' + INTERVAL '24 hours' AS elapsed;\nRESET TIME ZONE;",
    "result": "翌日の現地時刻はそれぞれ12:00と13:00。",
    "tip": "夏時間開始日に暦日を足すと経過は23時間になる例。営業時間の翌日指定とタイムアウトの経過時間を分ける。"
  },
  "db-403": {
    "example": "BEGIN;\nSELECT pg_sleep(0.02);\nSELECT CURRENT_TIMESTAMP = transaction_timestamp() AS same_start, clock_timestamp() > CURRENT_TIMESTAMP AS later;\nROLLBACK;",
    "result": "true、true。",
    "tip": "CURRENT_TIMESTAMPとnow()は取引開始。statement_timestamp()は現在の文の開始。clock_timestamp()は呼出時の実時刻で文中でも変わる。"
  },
  "db-405": {
    "example": "WITH t(at,n) AS (VALUES (TIMESTAMP '2026-12-01',10),(TIMESTAMP '2026-12-31 23:59',20),(TIMESTAMP '2027-01-01',30)) SELECT date_trunc('month',at),sum(n) FROM t WHERE at>=TIMESTAMP '2026-12-01' AND at<TIMESTAMP '2027-01-01' GROUP BY 1;",
    "result": "2026-12-01 00:00:00、30。",
    "tip": "グループ化用の式と検索条件を分ける。WHEREで列を関数で包むと、通常の列索引を利用しにくくなる場合がある。"
  },
  "db-506": {
    "example": "SELECT count(*),count(x),sum(x),avg(x),min(x),max(x) FROM (VALUES (10),(NULL),(30)) t(x);\nSELECT count(*),count(x),sum(x),avg(x),min(x),max(x) FROM (VALUES (10)) t(x) WHERE false;",
    "result": "1文目は3,2,40,20,10,30。2文目は0,0,NULL,NULL,NULL,NULLの1行。",
    "tip": "COUNT(*)とCOUNT(x)を区別する。空入力に通常のグループキーを付けるとグループがなく0行になる。"
  },
  "db-11": {
    "example": "WITH t(customer_id,amount) AS (VALUES (1,100),(1,NULL),(2,20)) SELECT customer_id,count(*),count(amount),sum(amount) FROM t GROUP BY customer_id ORDER BY customer_id;",
    "result": "顧客1は(2,1,100)、顧客2は(1,1,20)。",
    "tip": "GROUP BYは行をグループごとにまとめる。COUNT(*)は金額不明の行自体も数える。"
  },
  "db-44": {
    "example": "WITH t(shop,amount) AS (VALUES ('A',8000),('A',5000),('A',-2000),('B',9900)) SELECT shop,sum(amount) FROM t WHERE amount>0 GROUP BY shop HAVING sum(amount)>10000;",
    "result": "A、13000。Bは9900で除外。Aの-2000は集計前に除外。",
    "tip": "負額を除外してよいかは業務定義による。WHEREは明細単位で、HAVINGは集計したグループ単位。"
  },
  "db-76": {
    "example": "SELECT count(*),sum(x),coalesce(sum(x),0) FROM (VALUES (10)) t(x) WHERE false;",
    "result": "0、NULL、0の1行。",
    "tip": "SUM(COALESCE(x,0))に変えると空入力には補完する行がなく、結果はNULLのまま。"
  },
  "db-123": {
    "example": "WITH t(customer_id) AS (VALUES (1),(NULL::int)) SELECT customer_id,count(*),grouping(customer_id) FROM t GROUP BY GROUPING SETS ((customer_id),()) ORDER BY grouping(customer_id), customer_id NULLS LAST;",
    "result": "顧客1(1,1,0)、顧客不明(NULL,1,0)、全体(NULL,2,1)。",
    "tip": "NULLだけで小計・総計を判定すると元データのNULLと混ざる。SQLite実習にGROUPING SETSはない。"
  },
  "db-126": {
    "example": "WITH t(status) AS (VALUES ('paid'),('pending'),('paid'),(NULL)) SELECT count(*) AS total,count(*) FILTER (WHERE status='paid') AS paid,count(CASE WHEN status='paid' THEN 1 END) AS case_paid FROM t;",
    "result": "4、2、2。",
    "tip": "WHEREに書くと全体件数も2に減る。COUNT(CASE ... ELSE 0 END)は0も数える。"
  },
  "db-216": {
    "example": "CREATE TEMP TABLE gf_parent(id int PRIMARY KEY,name text);\nINSERT INTO gf_parent VALUES (1,'A'),(2,'B');\nSELECT p.id,p.name,count(c.pid) FROM gf_parent p LEFT JOIN (VALUES (1),(1)) c(pid) ON c.pid=p.id GROUP BY p.id ORDER BY p.id;",
    "result": "1,A,2と2,B,0。PostgreSQLは同じ基表の主キーでnameが決まると判断。",
    "tip": "移植する場合はGROUP BY p.id,p.nameと明記すると意図が明確。任意のUNIQUEや副問い合わせでも同じ扱いになるとは限らない。"
  },
  "db-304": {
    "example": "WITH t(x) AS (VALUES (10),(NULL),(30)) SELECT count(*),count(x),avg(x),avg(coalesce(x,0)) FROM t;",
    "result": "3、2、20、約13.33。",
    "tip": "不明を0にするのは入力の意味を変える。平均がNULLのときだけ表示0にしたいならCOALESCE(AVG(x),0)。"
  },
  "db-307": {
    "example": "WITH t(shop,sku,n) AS (VALUES ('A','X',10),('A','Y',20),('B','X',30)) SELECT shop,sku,sum(n),grouping(shop,sku) FROM t GROUP BY ROLLUP(shop,sku) ORDER BY grouping(shop,sku),shop,sku;",
    "result": "明細粒度3行、店舗小計A=30とB=30、総計60。GROUPINGの印は順に0・1・3。",
    "tip": "ROLLUP(shop,sku)はSKUだけの小計を生成しない。順序を逆にすると小計の軸も変わる。"
  },
  "db-312": {
    "example": "WITH t(customer_id,sku) AS (VALUES (1,'A'),(1,'A'),(1,'B'),(2,'A'),(NULL,'A')) SELECT count(*) FROM (SELECT DISTINCT customer_id,sku FROM t WHERE customer_id IS NOT NULL) d;",
    "result": "顧客とSKUの組は3件。",
    "tip": "顧客だけのCOUNT(DISTINCT customer_id)なら2。NULLを組として含めるかを要件に合わせて明示する。"
  },
  "db-413": {
    "example": "WITH t(sold,returned) AS (VALUES (2,1),(10,1),(0,0)) SELECT round(sum(returned)::numeric/nullif(sum(sold),0),4),round(avg(returned::numeric/nullif(sold,0)),4) FROM t;",
    "result": "全体の比率0.1667、店舗の比の単純平均0.3000。",
    "tip": "全体返品率は分母の大きい店舗の影響を受ける。店舗率平均とは異なる。NULLIFで0除算を避ける。"
  },
  "db-509": {
    "example": "WITH t(id,n) AS (VALUES (1,10),(2,20),(3,30),(4,40)) SELECT id,lag(n) OVER w,lead(n) OVER w,avg(n) OVER (ORDER BY id ROWS BETWEEN 2 PRECEDING AND CURRENT ROW) FROM t WINDOW w AS (ORDER BY id) ORDER BY id;",
    "result": "移動平均は10→15→20→30。最初のLAGと最後のLEADはNULL。",
    "tip": "同じグループの中で前後行を取るならPARTITION BYを加える。冒頭は実在する行数だけで平均する。"
  },
  "db-13": {
    "example": "WITH t(customer,id,n) AS (VALUES ('A',1,10),('A',2,20),('B',3,7)) SELECT customer,id,sum(n) OVER (PARTITION BY customer ORDER BY id ROWS UNBOUNDED PRECEDING) FROM t ORDER BY id;",
    "result": "Aは1行目10、2行目30、Bは7。結果は3行のまま。",
    "tip": "GROUP BYで顧客集約すれば2行。ウィンドウ関数は入力の行を維持して集計値を付ける。"
  },
  "db-45": {
    "example": "WITH t(id,score) AS (VALUES (1,100),(2,100),(3,90)) SELECT id,row_number() OVER (ORDER BY score DESC,id),rank() OVER (ORDER BY score DESC),dense_rank() OVER (ORDER BY score DESC) FROM t ORDER BY id;",
    "result": "ROW_NUMBER=1,2,3、RANK=1,1,3、DENSE_RANK=1,1,2。",
    "tip": "RANKのORDER BYにidを加えると同点判定が崩れる。表示順を安定させるidは外側のORDER BYで使う。"
  },
  "db-75": {
    "example": "WITH t(id,n) AS (VALUES (1,10),(2,20),(3,30)) SELECT id,sum(n) OVER (ORDER BY id ROWS BETWEEN 1 PRECEDING AND CURRENT ROW) FROM t ORDER BY id;",
    "result": "10、30、50。",
    "tip": "1 PRECEDINGは直前1行。UNBOUNDED PRECEDINGなら10、30、60と累積になる。"
  },
  "db-124": {
    "example": "WITH t(customer,id,d) AS (VALUES (1,1,DATE '2026-12-01'),(1,2,DATE '2026-12-05'),(2,3,DATE '2026-12-02')) SELECT id,d-lag(d) OVER (PARTITION BY customer ORDER BY d,id) AS days_since FROM t ORDER BY id;",
    "result": "NULL、4、NULL。",
    "tip": "「前の行」は「前日」とは限らない。先頭に前回購入がない場合は0日に変換せずNULLを区別する。"
  },
  "db-125": {
    "example": "WITH t(id,n) AS (VALUES (1,10),(2,20),(3,30)) SELECT id,last_value(n) OVER (ORDER BY id) AS standard_frame,last_value(n) OVER (ORDER BY id ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING) AS full_frame FROM t ORDER BY id;",
    "result": "既定は10,20,30。全範囲を指定すると全行30。",
    "tip": "LAST_VALUEはパーティション全体の末尾ではなくフレームの末尾。FIRST_VALUEはフレーム先頭を返す。"
  },
  "db-306": {
    "example": "WITH t(id,k,n) AS (VALUES (1,1,10),(2,1,20),(3,2,30)) SELECT id,sum(n) OVER (ORDER BY k,id ROWS UNBOUNDED PRECEDING),sum(n) OVER (ORDER BY k RANGE UNBOUNDED PRECEDING) FROM t ORDER BY id;",
    "result": "ROWSは10,30,60。RANGEは同じkの2行をまとめるので30,30,60。",
    "tip": "同点の扱いを比較する例。ROWSの順序にidを加え、どの行が先か固定している。"
  },
  "db-218": {
    "example": "SELECT ('{\"x\":null}'::jsonb->'x') IS NULL, ('{}'::jsonb->'x') IS NULL, ('{\"x\":null}'::jsonb->>'x') IS NULL, '{\"x\":null}'::jsonb ? 'x';",
    "result": "false、true、true、true。",
    "tip": "JSONのnull、キーなし、SQLのNULLを区別する。->>はテキストとして取得するため、キー存在の検査は?を使う。"
  },
  "db-412": {
    "example": "SELECT '{\"rank\":\"silver\"}'::jsonb ? 'rank', '{\"rank\":\"silver\"}'::jsonb @> '{\"rank\":\"gold\"}'::jsonb, '{\"rank\":\"gold\",\"region\":\"JP\"}'::jsonb @> '{\"rank\":\"gold\"}'::jsonb;",
    "result": "true、false、true。",
    "tip": "?はトップレベルのキーの存在を、@>は値を含む構造を検査する。検索要件と索引が対応する演算子も確認する。"
  },
  "db-40": {
    "example": "WITH t(n) AS (VALUES (1200),(500),(NULL::int)) SELECT n,case when n IS NULL then '未入力' when n>=1000 then '高額' else '通常' end FROM t ORDER BY n DESC NULLS LAST;",
    "result": "1200→高額、500→通常、NULL→未入力。",
    "tip": "最初に真になったWHENを採用する。条件がすべてFALSEまたはUNKNOWNでELSEも省略した場合はNULL。"
  },
  "db-41": {
    "example": "SELECT cast('0012' AS integer), cast(12.345 AS numeric(5,2)), pg_typeof(5/2), 5/2, 5::numeric/2;",
    "result": "12、12.35、integer、2、2.5。",
    "tip": "識別子の先頭ゼロを残すなら文字列のまま保持。数字にできない文字列のCASTはエラー。"
  },
  "db-42": {
    "example": "SELECT coalesce(NULL,0,99),nullif(5,5),nullif(5,0),100::numeric/nullif(0,0);",
    "result": "0、NULL、5、NULL。",
    "tip": "COALESCEは最初の非NULL。NULLIF(a,b)は等しければNULL。分母をNULLIFで保護すると結果がNULLになり、0%表示とは意味が異なる。"
  },
  "db-9": {
    "example": "SELECT (NULL::int=1) AS eq, NULL IS NULL AS missing, false AND NULL AS f_and_u, true OR NULL AS t_or_u;",
    "result": "NULL（UNKNOWN）、true、false、true。",
    "tip": "WHEREはTRUEのみ採用。CHECKはFALSEのみ拒否。同じ式でも書く場所によってNULL行の扱いが変わる。"
  }
};
const v18Questions = [
  {
    "id": "q-v18-1",
    "lessonId": "db-513",
    "text": "CONSTRAINT ddl_item_pk PRIMARY KEY(store_id,item_code) の ddl_item_pk は何か。",
    "choices": [
      "複合主キー制約の名前",
      "PRIMARY KEYに含まれる列",
      "採番用SEQUENCE"
    ],
    "reasons": [
      "CONSTRAINT直後の識別子は違反メッセージやALTERで参照できる名前。",
      "対象列は括弧内。",
      "CONSTRAINTは採番器を作る構文ではない。"
    ],
    "correct": 0,
    "type": "三択"
  },
  {
    "id": "q-v18-2",
    "lessonId": "db-514",
    "text": "qty int DEFAULT 0 CHECK(qty>=0) にqty=NULLを明示したとき、NOT NULLがなければどうなるか。",
    "choices": [
      "NULLを保存する",
      "0を保存する",
      "CHECK違反"
    ],
    "reasons": [
      "CHECKはUNKNOWNを許し、DEFAULTは明示NULLを置換しない。",
      "DEFAULTは列省略または指定時に使う。",
      "NULL>=0はFALSEではなくUNKNOWN。"
    ],
    "correct": 0,
    "type": "三択"
  },
  {
    "id": "q-v18-3",
    "lessonId": "db-515",
    "text": "PRIMARY KEY(order_id,line_no)の表に(1,1)がある。(2,1)の追加は可能か。",
    "choices": [
      "この主キー条件では可能",
      "line_noが重複するため不可",
      "order_idとline_noの両方が変わらないと不可"
    ],
    "reasons": [
      "異なるのは組全体なので重複しない。",
      "複合主キーは列単体の重複を禁止しない。",
      "どちらかが違えば組は異なる。"
    ],
    "correct": 0,
    "type": "三択"
  },
  {
    "id": "q-v18-4",
    "lessonId": "db-516",
    "text": "ON DELETE SET DEFAULTで既定値0へ変更したところ、親に0がない。どうなるか。",
    "choices": [
      "参照違反で削除が失敗",
      "子は0で保存される",
      "子行が自動で削除される"
    ],
    "reasons": [
      "変更後の参照値にも外部キーが適用される。",
      "SET DEFAULTは参照整合性の免除ではない。",
      "削除連鎖はCASCADE。"
    ],
    "correct": 0,
    "type": "三択"
  },
  {
    "id": "q-v18-5",
    "lessonId": "db-517",
    "text": "親を先に削除し、同じ取引内で子も削除して確定したい。使える条件は。",
    "choices": [
      "遅延検査を有効にしたNO ACTION",
      "ON DELETE RESTRICT",
      "既定の遅延されないNO ACTION"
    ],
    "reasons": [
      "コミット時に参照違反が残らなければよい。",
      "親側のRESTRICTは遅延できない。",
      "親DELETE文の終了時に子が残っている。"
    ],
    "correct": 0,
    "type": "三択"
  },
  {
    "id": "q-v18-6",
    "lessonId": "db-518",
    "text": "NULL許容の複合FKに(1,NULL)を入れた。MATCH FULLではどうなるか。",
    "choices": [
      "拒否する",
      "親に1があれば通る",
      "他方のNULLが既定値へ変わる"
    ],
    "reasons": [
      "すべてNULLまたはすべて非NULLで親ありの組だけ許す。",
      "片方NULLの組では照合自体を許さない。",
      "MATCHに値の置換機能はない。"
    ],
    "correct": 0,
    "type": "三択"
  },
  {
    "id": "q-v18-7",
    "lessonId": "db-519",
    "text": "CREATE DOMAINのCHECK(VALUE ...)のVALUEは何か。",
    "choices": [
      "検査されるドメイン型の値",
      "その表の全行",
      "自動生成用シーケンス"
    ],
    "reasons": [
      "特定の表の特定列名を指さず、各使用箇所の値を検査する。",
      "VALUEは集計対象の行集合ではない。",
      "VALUEに採番機能はない。"
    ],
    "correct": 0,
    "type": "三択"
  },
  {
    "id": "q-v18-8",
    "lessonId": "db-520",
    "text": "複数表の条件を宣言する標準SQLのCREATE ASSERTIONをPostgreSQL 16で使えるか。",
    "choices": [
      "構文は未実装",
      "拡張なしで使える",
      "CHECKの中ならCREATE ASSERTIONを呼べる"
    ],
    "reasons": [
      "標準SQL知識として扱い、必要なら別手段で設計する。",
      "PostgreSQL 16はCREATE ASSERTIONを提供していない。",
      "DDLをCHECKの式内に配置することはできない。"
    ],
    "correct": 0,
    "type": "三択"
  },
  {
    "id": "q-v18-9",
    "lessonId": "db-521",
    "text": "PostgreSQLでsetval('seq',500,false)の次のnextvalは。",
    "choices": [
      "500",
      "増分を加えた値",
      "必ずNULL"
    ],
    "reasons": [
      "falseは次回に設定値そのものを返す。",
      "第3引数trueとの違い。",
      "正常に取得できる範囲でNULLにはならない。"
    ],
    "correct": 0,
    "type": "三択"
  },
  {
    "id": "q-v18-10",
    "lessonId": "db-522",
    "text": "同じ行のqty×priceを保存するにはどの宣言が適切か。",
    "choices": [
      "GENERATED ALWAYS AS (qty*price) STORED",
      "GENERATED ALWAYS AS IDENTITY",
      "DEFAULT 0"
    ],
    "reasons": [
      "列から計算され、元の値の更新時にも再計算される。",
      "IDENTITYは採番のための宣言。",
      "省略時の値を入れるだけで積を更新しない。"
    ],
    "correct": 0,
    "type": "三択"
  },
  {
    "id": "q-v18-11",
    "lessonId": "db-523",
    "text": "tsrangeの[10:00,11:00)と[11:00,12:00)は&&で重なるか。",
    "choices": [
      "重ならない",
      "11:00の一点が重なる",
      "同じ日の時間なら重なる"
    ],
    "reasons": [
      "左側が11:00を含まない半開区間なので共通部分がない。",
      "前の区間は11:00を含まない。",
      "&&は日付が同じかでなく範囲の共通部分を検査する。"
    ],
    "correct": 0,
    "type": "三択"
  },
  {
    "id": "q-v18-12",
    "lessonId": "db-524",
    "text": "外部キーをNOT VALIDで追加した直後、新規の参照不整合行を挿入できるか。",
    "choices": [
      "できない",
      "VALIDATEまで新規行も通る",
      "既存違反行は自動削除される"
    ],
    "reasons": [
      "既存行の検証だけを延期し、新規挿入には適用する。",
      "全書込みの検査を無効にする指定ではない。",
      "追加時のNOT VALIDはデータを修復しない。"
    ],
    "correct": 0,
    "type": "三択"
  },
  {
    "id": "q-v18-13",
    "lessonId": "db-525",
    "text": "親削除が成功し、CASCADE側とSET NULL側に子が1行ずつあった。子の結果は。",
    "choices": [
      "前者は0行、後者は1行で参照値NULL",
      "両方0行",
      "両方1行で参照値NULL"
    ],
    "reasons": [
      "削除連鎖と関連解除の違い。",
      "SET NULLでは子行を削除しない。",
      "CASCADEの親DELETEは子を削除する。"
    ],
    "correct": 0,
    "type": "三択"
  },
  {
    "id": "q-v18-14",
    "lessonId": "db-526",
    "text": "MINVALUE 2 MAXVALUE 10 INCREMENT BY 2 CYCLEで直前の値が10。次の値は。",
    "choices": [
      "2",
      "12",
      "直前の値10を再利用"
    ],
    "reasons": [
      "昇順シーケンスの循環は最小値へ戻る。",
      "MAXVALUEを超えない。",
      "上限に達すると範囲の反対側から再開する。"
    ],
    "correct": 0,
    "type": "三択"
  },
  {
    "id": "q-v18-15",
    "lessonId": "db-527",
    "text": "DOMAINにDEFAULT 1、使用列にDEFAULT 0。列を指定せず挿入すると。",
    "choices": [
      "0",
      "1",
      "NULL"
    ],
    "reasons": [
      "列側のDEFAULTが優先。",
      "列側の上書きがない場合にDOMAIN既定値が使われる。",
      "既定値が定義されている。"
    ],
    "correct": 0,
    "type": "三択"
  },
  {
    "id": "q-v18-16",
    "lessonId": "db-126",
    "text": "COUNT(CASE WHEN status='paid' THEN 1 ELSE 0 END)は何を数えるか。",
    "choices": [
      "全入力行",
      "paid行だけ",
      "不一致行だけ"
    ],
    "reasons": [
      "1も0も非NULL。",
      "ELSEを省いて不一致をNULLにする場合と異なる。",
      "両枝の数値が計数される。"
    ],
    "correct": 0,
    "type": "三択"
  },
  {
    "id": "q-v18-17",
    "lessonId": "db-125",
    "text": "一意な並びで値10、20、30。既定フレームのLAST_VALUEは2行目で何か。",
    "choices": [
      "20",
      "30",
      "10"
    ],
    "reasons": [
      "現在行までのフレームの末尾。",
      "全パーティションをフレームにした場合の値。",
      "先頭を求めるFIRST_VALUEに相当する値。"
    ],
    "correct": 0,
    "type": "三択"
  },
  {
    "id": "q-v18-18",
    "lessonId": "db-399",
    "text": "PostgreSQLのconcat_ws('-', 'A','','B')は。",
    "choices": [
      "A--B",
      "A-B",
      "NULL"
    ],
    "reasons": [
      "空文字は引数として残り、前後の区切りが付く。",
      "NULLならこの結果になる。",
      "concat_wsは空文字をNULLに変換しない。"
    ],
    "correct": 0,
    "type": "三択"
  },
  {
    "id": "q-v18-19",
    "lessonId": "db-307",
    "text": "ROLLUP(shop,sku)に含まれないグループ化集合は。",
    "choices": [
      "(sku)",
      "(shop)",
      "()"
    ],
    "reasons": [
      "左からの接頭辞の粒度を作るのでSKU単独はない。",
      "店舗単位の小計を作る。",
      "グルーピング列なしの総計も作る。"
    ],
    "correct": 0,
    "type": "三択"
  }
];
const v18SqlExamples = [
  [
    "DDL実習：複合主キーとDEFAULT",
    "DROP TABLE IF EXISTS temp.ddl_item;\nCREATE TEMP TABLE ddl_item (\n  store_id int NOT NULL,\n  item_code text NOT NULL,\n  qty int DEFAULT 0 NOT NULL,\n  CONSTRAINT ddl_item_pk PRIMARY KEY (store_id, item_code),\n  CONSTRAINT ddl_item_qty_check CHECK (qty >= 0)\n);\nINSERT INTO ddl_item (store_id,item_code) VALUES (1,'A');\nSELECT * FROM ddl_item;"
  ],
  [
    "DDL実習：外部キーのON DELETE SET NULL",
    "PRAGMA foreign_keys=ON;\nDROP TABLE IF EXISTS temp.ddl_demo_child;\nDROP TABLE IF EXISTS temp.ddl_demo_parent;\nCREATE TEMP TABLE ddl_demo_parent (id integer PRIMARY KEY);\nCREATE TEMP TABLE ddl_demo_child (\n  id integer PRIMARY KEY,\n  parent_id integer REFERENCES ddl_demo_parent(id) ON DELETE SET NULL\n);\nINSERT INTO ddl_demo_parent VALUES (1);\nINSERT INTO ddl_demo_child VALUES (10, 1);\nDELETE FROM ddl_demo_parent WHERE id=1;\nSELECT * FROM ddl_demo_child;"
  ]
];
