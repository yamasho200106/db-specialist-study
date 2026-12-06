const v16Lessons = [
  {
    "id": "db-501",
    "group": "SQL",
    "title": "SELECTの論理処理順",
    "priority": 5,
    "practical": 5,
    "goal": "句ごとに何が一行を表すかを追跡する",
    "body": "FROMとJOINで入力を作り、WHEREで行、GROUP BYで集約の単位、HAVINGでグループを選ぶ。次にSELECTで出力列を作り、DISTINCTで重複を除き、ORDER BYで並べてから件数を制限する。実行計画の物理的な順序はこの論理順と一致する必要はない。",
    "example": "SELECT sku, SUM(qty) AS units FROM line WHERE qty > 0 GROUP BY sku HAVING SUM(qty) >= 2 ORDER BY units DESC, sku;",
    "tip": "同じSELECTのunitsをWHEREで使いたい場合、まず副問い合わせやCTEで列に変換する。",
    "source": "selectpg",
    "syllabus": "4-3"
  },
  {
    "id": "db-502",
    "group": "SQL",
    "title": "DISTINCT・NULLS FIRST/LAST・FETCH FIRST",
    "priority": 5,
    "practical": 5,
    "goal": "重複排除、NULLの順序、件数制限を組み合わせる",
    "body": "DISTINCTは出力列の組全体で重複を除く。NULLの順序をNULLS FIRST/LASTで明示できる。標準形のFETCH FIRSTは並べた結果の先頭を取る。PostgreSQLの既定では昇順でNULLは末尾、降順で先頭。",
    "example": "SELECT DISTINCT amount FROM (VALUES (NULL::int),(20),(20),(10)) t(amount) ORDER BY amount DESC NULLS LAST FETCH FIRST 2 ROWS ONLY; -- 20,10",
    "tip": "SQLite実習では末尾をLIMIT 2に置換できる。元行を選ぶ処理なら同値を識別するORDER BYも必要。",
    "source": "selectpg",
    "syllabus": "4-3"
  },
  {
    "id": "db-503",
    "group": "SQL",
    "title": "文字列関数の比較とPOSITION",
    "priority": 4,
    "practical": 5,
    "goal": "変換・検索・切出し・長さを使い分ける",
    "body": "UPPER/LOWERは大文字・小文字への変換、POSITIONは部分文字列の最初の位置を返す。PostgreSQLの文字位置は1始まりで、未発見では0。SUBSTRINGは切出し、CHAR_LENGTHは文字数、TRIMは端の空白などを除く。",
    "example": "SELECT UPPER('ab'), LOWER('XY'), POSITION('BC' IN 'ABCDE'), POSITION('Z' IN 'ABCDE'), SUBSTRING('ABCDE' FROM 2 FOR 3), CHAR_LENGTH('東京'), TRIM(' A '); -- AB,xy,2,0,BCD,2,A",
    "tip": "SQLite実習ではPOSITIONの代わりにinstr(文字列,検索語)を使用できる。大小変換の対象文字と比較規則は環境に依存する。",
    "source": "pgString",
    "syllabus": "4-3"
  },
  {
    "id": "db-504",
    "group": "SQL",
    "title": "ABS・MOD・ROUND・FLOOR・CEILING・TRUNC",
    "priority": 4,
    "practical": 5,
    "goal": "小数や負数で各関数の結果を予測する",
    "body": "ABSは絶対値、MODは余り。PostgreSQLでROUND(numeric,桁)は指定した小数桁へ丸め、TRUNC(numeric,桁)はその桁で切る。FLOORは以下の最大整数、CEILINGは以上の最小整数なので、負数で切捨てと異なる。",
    "example": "SELECT ABS(-5), MOD(7,3), ROUND(12.345::numeric,2), FLOOR(-1.2), CEILING(-1.2), TRUNC(-1.29::numeric,1); -- 5,1,12.35,-2,-1,-1.2",
    "tip": "金額の丸めにはnumericのような十進型を使い、明細と合計のどちらで丸めるかも決める。",
    "source": "pgMath",
    "syllabus": "4-3"
  },
  {
    "id": "db-505",
    "group": "SQL",
    "title": "EXTRACT・CURRENT_DATE・日付差分・INTERVAL",
    "priority": 4,
    "practical": 5,
    "goal": "時刻の成分抽出と期間演算の戻り値を区別する",
    "body": "EXTRACTは日時やINTERVALから年月日などの成分を取り出す。CURRENT_DATEの値はPostgreSQLではトランザクション開始時点とセッションの時間帯に基づく。DATE同士の引算は整数の日数、DATEへの整数加算は日付、DATEへのINTERVAL加算はタイムスタンプになる。",
    "example": "SELECT EXTRACT(YEAR FROM DATE '2026-12-04'), DATE '2026-12-04'+7, DATE '2026-12-04'-DATE '2026-12-01', DATE '2026-12-04'+INTERVAL '2 hours'; -- 2026,12月11日,3,12月4日02:00",
    "tip": "月を足す操作は一定の日数を足す操作と異なる。SQLiteではdate関数やjuliandayを使い分ける。",
    "source": "datetime",
    "syllabus": "4-3"
  },
  {
    "id": "db-506",
    "group": "SQL",
    "title": "COUNT・SUM・AVG・MIN・MAXと空集合の比較",
    "priority": 5,
    "practical": 5,
    "goal": "NULLしかない集合と行自体がない集合の違いを説明する",
    "body": "COUNT(*)は行数、COUNT(x)は非NULL行数。SUM・AVG・MIN・MAXは非NULL値を集約する。非NULL値がないとCOUNT(x)は0、後者4つはNULL。GROUP BYなしの集約は空入力でも通常1行を返すが、通常のGROUP BYは空入力からグループを作らない。",
    "example": "SELECT COUNT(*),COUNT(x),SUM(x),AVG(x),MIN(x),MAX(x) FROM (VALUES (10),(NULL),(30)) t(x); -- 3,2,40,20,10,30。WHERE FALSEを付けると0,0,NULL,NULL,NULL,NULL。",
    "tip": "SUMのNULLを0にするならCOALESCEを集約の外に置く。AVGの内側で0補完すると分母も変わる。",
    "source": "aggregate",
    "syllabus": "4-3"
  },
  {
    "id": "db-507",
    "group": "SQL",
    "title": "INNER JOIN・CROSS JOIN・自己結合",
    "priority": 5,
    "practical": 5,
    "goal": "結合条件と別名で残る組を判断する",
    "body": "INNER JOINは照合条件を満たす組だけを残し、CROSS JOINは全組合せを作る。自己結合は同じ表を二つの役割で用いる。自己結合が無条件に対角行や左右対称の組を除くことはない。",
    "example": "WITH item(id,price) AS (VALUES (1,100),(2,200),(3,200)) SELECT a.id,b.id FROM item a JOIN item b ON a.price=b.price AND a.id<b.id; -- (2,3)。item同士のCROSS JOINは9行。",
    "tip": "同額の商品ペアではa.id<>b.idだと(2,3)と(3,2)の両方が残る。",
    "source": "tableexpr",
    "syllabus": "4-3"
  },
  {
    "id": "db-508",
    "group": "SQL",
    "title": "INTERSECTの優先順位と集合演算のNULL",
    "priority": 4,
    "practical": 4,
    "goal": "括弧とNULLで結果がどう変わるか説明する",
    "body": "PostgreSQLではINTERSECTがUNION・EXCEPTより強く結合する。UNIONなどの重複排除では同じ位置のNULL同士を区別しない。通常の等号によるNULL比較とは別の規則。",
    "example": "SELECT 1 UNION SELECT 2 INTERSECT SELECT 2; -- 1と2。SELECT NULL::int UNION SELECT NULL::int; -- NULLが1行。",
    "tip": "読み手と製品差を考慮し、混在する集合演算は括弧で明示する。並びが必要なら最後にORDER BY。",
    "source": "queries",
    "syllabus": "4-3"
  },
  {
    "id": "db-509",
    "group": "SQL",
    "title": "LEAD・LAGと移動平均",
    "priority": 5,
    "practical": 5,
    "goal": "前後の参照行とフレーム内の行を区別する",
    "body": "LEADは後ろ、LAGは前の行を参照し、指定された行がないと既定でNULL。移動平均はAVGにフレームを指定する。PARTITION BYで区分し、ORDER BYを一意にして行の位置を定める。",
    "example": "WITH t(id,n) AS (VALUES (1,10),(2,20),(3,30),(4,40)) SELECT id, LAG(n) OVER(ORDER BY id), LEAD(n) OVER(ORDER BY id), AVG(n) OVER(ORDER BY id ROWS BETWEEN 2 PRECEDING AND CURRENT ROW) AS moving FROM t ORDER BY id; -- 移動平均10,15,20,30",
    "tip": "冒頭の行は最大3行に満たない母数で計算する。固定3行でない期間を除きたいときは別に行数を判定する。",
    "source": "window",
    "syllabus": "4-3"
  },
  {
    "id": "db-510",
    "group": "SQL",
    "title": "最大値の全行・代表一行・重複キー",
    "priority": 5,
    "practical": 5,
    "goal": "相関MAXとROW_NUMBERを要件で選ぶ",
    "body": "相関MAXとの等価比較は、グループで最大値を取る行をすべて残す。代表一行が必要ならROW_NUMBERを使い、同値を解消する順序まで指定する。重複キーの一覧だけが必要ならGROUP BYとHAVING COUNT(*)>1。",
    "example": "WITH t(id,g,n) AS (VALUES (1,'A',9),(2,'A',9),(3,'B',4)) SELECT id FROM t a WHERE n=(SELECT MAX(b.n) FROM t b WHERE b.g=a.g) ORDER BY id; -- 1,2,3",
    "tip": "MAXはNULLを除外する。全値がNULLのグループは等価比較で行が残らないので扱いを先に決める。",
    "source": "comparison",
    "syllabus": "4-3"
  },
  {
    "id": "db-511",
    "group": "定義・権限",
    "title": "CREATE PROCEDURE・CALLと関数",
    "priority": 4,
    "practical": 4,
    "goal": "手続呼出しと式からの値取得を使い分ける",
    "body": "PostgreSQLのプロシージャはCREATE PROCEDUREで定義しCALLで呼ぶ。関数はCREATE FUNCTIONで戻り値を定義し、SELECTの式や表を返す形で利用できる。プロシージャのトランザクション制御はCALLの呼出し状況や定義に制約がある。",
    "example": "CREATE PROCEDURE note_noop() LANGUAGE SQL AS $$ SELECT 1; $$; CALL note_noop(); DROP PROCEDURE note_noop();",
    "tip": "PostgreSQL用の例。SQLite実習にはCREATE PROCEDUREとCALLがない。",
    "source": "pgProcedure",
    "syllabus": "4-3"
  },
  {
    "id": "db-512",
    "group": "SQL",
    "title": "二段LEFT JOINで未受注も含める",
    "priority": 5,
    "practical": 5,
    "goal": "二つ目の結合でも起点の全顧客を保持する",
    "body": "全顧客から受注をLEFT JOINし、その先の明細もLEFT JOINすると、受注も明細もない顧客を残せる。二段目をINNER JOINにすると、NULL補完された受注は明細に照合できず失われる。",
    "example": "SELECT c.customer_id, COALESCE(SUM(d.quantity*d.unit_price),0) AS amount FROM commute_customer c LEFT JOIN commute_orders o ON o.customer_id=c.customer_id LEFT JOIN commute_order_detail d ON d.order_id=o.order_id GROUP BY c.customer_id ORDER BY amount DESC,c.customer_id; -- (1,700),(2,200),(3,0)",
    "tip": "SQL実習で先に「PDFの受注モデルを準備」を実行する。COUNT(*)はLEFT JOINの補完行も数える。",
    "source": "tableexpr",
    "syllabus": "4-3"
  }
];

const v16Questions = [
  {
    "id": "q-v16-1",
    "lessonId": "db-501",
    "text": "SQLの論理処理順で、各行のqty>0とグループのSUM(qty)>=10はどこに書くか。",
    "choices": [
      "前者はWHERE、後者はHAVING",
      "両方WHERE",
      "前者はORDER BY、後者はHAVING"
    ],
    "reasons": [
      "WHEREは入力行を、HAVINGはグループを絞る。",
      "同じ段のWHEREではその後に計算されるSUMを条件にできない。",
      "ORDER BYは並べ替えで入力行を除かない。"
    ],
    "correct": 0,
    "type": "三択"
  },
  {
    "id": "q-v16-2",
    "lessonId": "db-501",
    "text": "SELECT qty*price AS total FROM line WHERE total>1000 は、入力表にtotal列がない場合どう直すか。",
    "choices": [
      "式をWHEREに書くか副問い合わせでtotalを列にする",
      "ORDER BY totalへ移せば同じ結果",
      "DISTINCTを付ける"
    ],
    "reasons": [
      "その段のWHEREではSELECTの出力別名を参照できない。",
      "並べ替えても1000以下の行は消えない。",
      "重複を除くだけで金額条件を適用しない。"
    ],
    "correct": 0,
    "type": "三択"
  },
  {
    "id": "q-v16-3",
    "lessonId": "db-502",
    "text": "値がNULL、30、30、20、10。DISTINCT、降順NULLS LAST、FETCH FIRST 2 ROWS ONLYの結果は。",
    "choices": [
      "30、20",
      "30、30",
      "NULL、30"
    ],
    "reasons": [
      "重複を除き、NULLを末尾に置いた先頭2件。",
      "DISTINCTが30の重複を除く。",
      "NULLS LASTがNULLを末尾へ送る。"
    ],
    "correct": 0,
    "type": "三択"
  },
  {
    "id": "q-v16-4",
    "lessonId": "db-503",
    "text": "PostgreSQLで POSITION('Z' IN 'ABCDE') の結果は。",
    "choices": [
      "0",
      "NULL",
      "-1"
    ],
    "reasons": [
      "検索語がなければ0を返す。",
      "非NULL入力で見つからない場合の結果はNULLではなく0。",
      "POSITIONの未発見値は0。"
    ],
    "correct": 0,
    "type": "三択"
  },
  {
    "id": "q-v16-5",
    "lessonId": "db-503",
    "text": "PostgreSQLで POSITION('京' IN '東京') が返す値は。",
    "choices": [
      "2",
      "4",
      "1"
    ],
    "reasons": [
      "文字数を1始まりで数える。",
      "先頭文字がUTF-8で3バイトでも、求めるのはバイト位置ではない。",
      "京は2番目の文字。"
    ],
    "correct": 0,
    "type": "三択"
  },
  {
    "id": "q-v16-6",
    "lessonId": "db-504",
    "text": "PostgreSQLで FLOOR(-1.2) と CEILING(-1.2) は。",
    "choices": [
      "-2と-1",
      "-1と-2",
      "-1と-1"
    ],
    "reasons": [
      "FLOORは以下の最大整数、CEILINGは以上の最小整数。",
      "両関数の向きが逆。",
      "FLOOR(-1.2)は0へ近づく切捨てではない。"
    ],
    "correct": 0,
    "type": "三択"
  },
  {
    "id": "q-v16-7",
    "lessonId": "db-504",
    "text": "ROUND(12.345::numeric,2) と TRUNC(12.345::numeric,2) の結果は。",
    "choices": [
      "12.35と12.34",
      "両方12.34",
      "12.34と12.35"
    ],
    "reasons": [
      "ROUNDは丸め、TRUNCは小数2桁の先を切り落とす。",
      "ROUNDでは小数第3位の5で繰り上がる。",
      "丸めと切捨ての順序が逆。"
    ],
    "correct": 0,
    "type": "三択"
  },
  {
    "id": "q-v16-8",
    "lessonId": "db-505",
    "text": "PostgreSQLで DATE '2026-12-04' - DATE '2026-12-01' の戻り値は。",
    "choices": [
      "整数3",
      "INTERVAL '3 hours'",
      "DATE '2026-01-03'"
    ],
    "reasons": [
      "DATE同士の差は日数の整数。",
      "日数を時間に変える演算ではない。",
      "差分は別の日付を構築しない。"
    ],
    "correct": 0,
    "type": "三択"
  },
  {
    "id": "q-v16-9",
    "lessonId": "db-505",
    "text": "DATE '2026-12-04' + INTERVAL '2 hours' の結果に時間部分はあるか。",
    "choices": [
      "ある。2026-12-04 02:00",
      "ない。DATEは加算後も必ずDATE",
      "ある。2026-12-06 00:00"
    ],
    "reasons": [
      "PostgreSQLではこの演算がタイムスタンプを返す。",
      "DATEとINTERVALの組では結果型が変わる。",
      "2 hoursは2日ではない。"
    ],
    "correct": 0,
    "type": "三択"
  },
  {
    "id": "q-v16-10",
    "lessonId": "db-506",
    "text": "NULLを2行持つ入力で、COUNT(*)、COUNT(x)、MIN(x)、MAX(x)は。",
    "choices": [
      "2、0、NULL、NULL",
      "2、2、0、0",
      "0、0、NULL、NULL"
    ],
    "reasons": [
      "COUNT(*)だけが全行を数え、最小・最大は非NULL入力がないのでNULL。",
      "COUNT(x)はNULLを除き、最小・最大を0へ補わない。",
      "COUNT(*)はNULLを含む行も2件数える。"
    ],
    "correct": 0,
    "type": "三択"
  },
  {
    "id": "q-v16-11",
    "lessonId": "db-506",
    "text": "空入力にGROUP BYなしでSELECT COUNT(*), SUM(x)を実行する。",
    "choices": [
      "0とNULLの1行",
      "0行",
      "0と0の1行"
    ],
    "reasons": [
      "全体集約が一行を生成する。",
      "通常のグループキー付き集約と混同している。",
      "SUMの空入力はNULL。"
    ],
    "correct": 0,
    "type": "三択"
  },
  {
    "id": "q-v16-12",
    "lessonId": "db-507",
    "text": "一方の表が3行、他方が4行。この二表をCROSS JOINした件数は。",
    "choices": [
      "12",
      "7",
      "3"
    ],
    "reasons": [
      "3×4のすべての組を出す。",
      "二表の件数を足す操作ではない。",
      "右側の一致有無だけを判定する半結合ではない。"
    ],
    "correct": 0,
    "type": "三択"
  },
  {
    "id": "q-v16-13",
    "lessonId": "db-507",
    "text": "自己結合で同額の商品ペアを左右逆順もまとめて一組にしたい。必要な条件は。",
    "choices": [
      "商品IDの大小条件をpriceの一致と併用する",
      "a.id<>b.idだけ",
      "価格が一致することだけ"
    ],
    "reasons": [
      "a.id<b.idなら対角と逆順を除ける。",
      "価格が異なる組と逆順も残る。",
      "同じ商品同士と逆順のペアも残る。"
    ],
    "correct": 0,
    "type": "三択"
  },
  {
    "id": "q-v16-14",
    "lessonId": "db-508",
    "text": "PostgreSQLで SELECT 1 UNION SELECT 2 INTERSECT SELECT 2 が返す集合は。",
    "choices": [
      "1と2",
      "2のみ",
      "1のみ"
    ],
    "reasons": [
      "2 INTERSECT 2を先に計算し、その結果と1をUNIONする。",
      "UNIONの方を括弧で先に計算した場合の結果。",
      "右側のINTERSECTは値2を返す。"
    ],
    "correct": 0,
    "type": "三択"
  },
  {
    "id": "q-v16-15",
    "lessonId": "db-508",
    "text": "SELECT NULL::int UNION SELECT NULL::int は何行か。",
    "choices": [
      "1行",
      "2行",
      "0行"
    ],
    "reasons": [
      "UNIONの重複除去ではNULL同士を区別しない。",
      "UNION ALLなら2行。",
      "NULLの行を落とす条件はない。"
    ],
    "correct": 0,
    "type": "三択"
  },
  {
    "id": "q-v16-16",
    "lessonId": "db-509",
    "text": "顧客内の金額が時系列に10、15。2行目のLEAD(amount)はオフセット・既定値を省略した場合どうなるか。",
    "choices": [
      "NULL",
      "10",
      "15"
    ],
    "reasons": [
      "同一パーティションの次行がない。",
      "10はLAGで参照する前行。",
      "LEADの既定は1行先で、現在行ではない。"
    ],
    "correct": 0,
    "type": "三択"
  },
  {
    "id": "q-v16-17",
    "lessonId": "db-509",
    "text": "直近3行の移動AVGで、パーティション先頭2行の値が10と20。2行目の結果は。",
    "choices": [
      "15",
      "10",
      "20"
    ],
    "reasons": [
      "存在する2行がフレームに入る。",
      "欠けた1行を0で補って3で割る規則はない。",
      "現在の行だけではなく前行も含む。"
    ],
    "correct": 0,
    "type": "三択"
  },
  {
    "id": "q-v16-18",
    "lessonId": "db-510",
    "text": "同カテゴリの点数が90、90、70。相関MAXとの等価比較は何行を返すか。",
    "choices": [
      "2行",
      "1行",
      "3行"
    ],
    "reasons": [
      "最高点の2行がともに等価条件を満たす。",
      "ROW_NUMBERで代表行だけを選んだ場合の件数。",
      "70はMAXの90と一致しない。"
    ],
    "correct": 0,
    "type": "三択"
  },
  {
    "id": "q-v16-19",
    "lessonId": "db-510",
    "text": "特定キーが重複しているキーだけを一覧にするために適した組合せは。",
    "choices": [
      "GROUP BY key HAVING COUNT(*)>1",
      "SELECT DISTINCT key",
      "WHERE COUNT(*)>1"
    ],
    "reasons": [
      "同じキーでグループ化して2行以上を残す。",
      "キーの出現回数がわからない。",
      "その段のWHEREでは集約値で絞れない。"
    ],
    "correct": 0,
    "type": "三択"
  },
  {
    "id": "q-v16-20",
    "lessonId": "db-511",
    "text": "PostgreSQLに定義したプロシージャprocを呼ぶ文は。",
    "choices": [
      "CALL proc();",
      "SELECT proc();",
      "EXECUTE proc();"
    ],
    "reasons": [
      "プロシージャを呼び出すSQL文。",
      "SELECTの式として使うのは関数。",
      "PostgreSQLのSQLのEXECUTEは準備済み文を実行する形。"
    ],
    "correct": 0,
    "type": "三択"
  },
  {
    "id": "q-v16-21",
    "lessonId": "db-511",
    "text": "PostgreSQLのすべてのCALLでCOMMITを書けるか。",
    "choices": [
      "呼出し状況などによって制約がある",
      "常に書ける",
      "CALLでは絶対に書けない"
    ],
    "reasons": [
      "明示的なトランザクションブロック内のCALLなどでは制限される。",
      "プロシージャであることだけでは許可条件を満たさない。",
      "要件を満たした手続呼出しではトランザクション制御が可能な場合がある。"
    ],
    "correct": 0,
    "type": "三択"
  },
  {
    "id": "q-v16-22",
    "lessonId": "db-512",
    "text": "未受注顧客を残す集計で二段目の結合をINNER JOINに変更した。未受注顧客は。",
    "choices": [
      "消える",
      "残る",
      "明細件数だけが増える"
    ],
    "reasons": [
      "受注列がNULLで、明細への等価結合に一致しない。",
      "一段目のLEFT JOINだけでは二段目で行が除かれる。",
      "未受注顧客の行は二段目で落ちる。"
    ],
    "correct": 0,
    "type": "三択"
  },
  {
    "id": "q-v16-23",
    "lessonId": "db-512",
    "text": "未受注顧客に対するSUM(d.quantity*d.unit_price)を0へ変換する式は。",
    "choices": [
      "COALESCE(SUM(d.quantity*d.unit_price),0)",
      "COUNT(*)",
      "SUM(DISTINCT d.unit_price)"
    ],
    "reasons": [
      "SUMのNULL結果を明示的に0にする。",
      "補完行の件数を数えるため金額にならない。",
      "数量を含まず、同じ単価の行もまとめてしまう。"
    ],
    "correct": 0,
    "type": "三択"
  },
  {
    "id": "q-v16-24",
    "lessonId": "db-299",
    "text": "端末ごとに伝票番号が再利用される設計。店舗AとBの伝票番号100を識別できる制約は。",
    "choices": [
      "採番範囲の店舗・端末等と伝票番号の組に一意性を置く",
      "伝票番号だけを全体でUNIQUEにする",
      "テーブル行の並び順で区別する"
    ],
    "reasons": [
      "範囲を含めて業務キー全体を検証できる。",
      "別範囲の正当な伝票番号の再利用まで拒否する。",
      "行順は永続的な識別子ではない。"
    ],
    "correct": 0,
    "type": "三択"
  },
  {
    "id": "q-v16-25",
    "lessonId": "db-315",
    "text": "決済連携先への確定要求がタイムアウトした。再送前に確認すべきことは。",
    "choices": [
      "同じ操作IDの既存結果",
      "異なる操作IDで即送信",
      "タイムアウトで必ず取消済みと判断"
    ],
    "reasons": [
      "要求先だけは確定している可能性がある。",
      "未確認の既存成功と二重になる可能性がある。",
      "返信失敗と処理中止は別。"
    ],
    "correct": 0,
    "type": "三択"
  },
  {
    "id": "q-v16-26",
    "lessonId": "db-344",
    "text": "テストで100件中40件がタイムアウトし、残りのp95は目標内。報告に必要な判断は。",
    "choices": [
      "成功側の測定値とタイムアウト率を別に評価する",
      "p95だけで合格",
      "タイムアウトを処理時間0と置く"
    ],
    "reasons": [
      "遅い40件を分母から落として合格を判断できない。",
      "失敗率が隠れている。",
      "欠測や失敗を最短応答に変換している。"
    ],
    "correct": 0,
    "type": "三択"
  },
  {
    "id": "q-v16-27",
    "lessonId": "db-357",
    "text": "差分取込で、位置を進めてからDBコミット前に停止すると何が起こり得るか。",
    "choices": [
      "次回に未適用レコードを飛ばす",
      "必ず同じレコードをもう一度読む",
      "元の変更がソースから必ず削除される"
    ],
    "reasons": [
      "位置が進んだのに反映は取り消されたため。",
      "位置が保持済みならその手前を読まない。",
      "受信側位置の更新だけでソース行は削除されない。"
    ],
    "correct": 0,
    "type": "三択"
  },
  {
    "id": "q-v16-28",
    "lessonId": "db-169",
    "text": "既存行に参照違反がある表へ外部キーをNOT VALIDで追加した。新たな違反INSERTは。",
    "choices": [
      "拒否される",
      "VALIDATEまで常に通る",
      "既存行の違反とともに自動訂正される"
    ],
    "reasons": [
      "既存行の初回検査を延期し、新規の違反を許す仕組みではない。",
      "追加後のデータには制約が適用される。",
      "制約は違反を訂正しない。"
    ],
    "correct": 0,
    "type": "三択"
  },
  {
    "id": "q-v16-29",
    "lessonId": "db-365",
    "text": "平均稼働時間199時間、平均修復時間1時間の単純な交替モデルで可用性は。",
    "choices": [
      "99.5%",
      "99.0%",
      "0.5%"
    ],
    "reasons": [
      "199/(199+1)。",
      "平均稼働が99時間の場合の割合。",
      "停止時間の割合。"
    ],
    "correct": 0,
    "type": "三択"
  },
  {
    "id": "q-v16-30",
    "lessonId": "db-469",
    "text": "実行計画のFilterで99%の候補を除外し、Index Condに店舗がない。最初に確認することは。",
    "choices": [
      "店舗条件を索引の探索条件にできるかと実行費用",
      "重複行をDISTINCTで消す",
      "VACUUMを止める"
    ],
    "reasons": [
      "読んでから大量に捨てている可能性を評価できる。",
      "取得候補を減らせるという根拠がない。",
      "候補の索引選択を改善する手段ではない。"
    ],
    "correct": 0,
    "type": "三択"
  },
  {
    "id": "q-v16-31",
    "lessonId": "db-478",
    "text": "更新のない時間帯にレプリカの最終適用時刻が数時間前だった。遅延判断に必要なものは。",
    "choices": [
      "ソース・受信・適用位置の関係",
      "最後の接続時刻だけ",
      "DBの容量だけ"
    ],
    "reasons": [
      "時刻が古いことだけでは未適用があるとはいえない。",
      "更新位置を比較していない。",
      "未適用の変更量を識別できない。"
    ],
    "correct": 0,
    "type": "三択"
  },
  {
    "id": "q-v16-32",
    "lessonId": "db-457",
    "text": "PostgreSQLで不存在の会員番号をFOR UPDATEで調べて0行。番号重複防止に必要なものは。",
    "choices": [
      "登録列への一意制約",
      "そのSELECTをもう一度実行する",
      "SELECTにORDER BYを加える"
    ],
    "reasons": [
      "不存在の行を返さないため取得した行ロックだけでは保証できない。",
      "並行する別処理との競合は解消されない。",
      "結果の順序は重複制約にならない。"
    ],
    "correct": 0,
    "type": "三択"
  },
  {
    "id": "q-v16-33",
    "lessonId": "db-429",
    "text": "相互に必須外部キーを持つ二行を一トランザクションで追加したい。適切な方法は。",
    "choices": [
      "適用可能な両外部キーを遅延し、確定時に両行を満たす",
      "一方だけ追加してコミットする",
      "外部キーの索引を消す"
    ],
    "reasons": [
      "途中の未充足を許す設計ができる。",
      "確定時にも参照先がない。",
      "参照整合性の検査時点は変わらない。"
    ],
    "correct": 0,
    "type": "三択"
  },
  {
    "id": "q-v16-34",
    "lessonId": "db-500",
    "text": "会員5%引きと10%クーポンが同時成立。決定表に最優先で載せるべきことは。",
    "choices": [
      "併用可否と適用順、端数規則",
      "割引名の表示色",
      "単独の5%条件だけ"
    ],
    "reasons": [
      "同時成立時の計算方法と検査結果を確定できる。",
      "計算ルールにはならない。",
      "同時成立の場合が未定義のまま。"
    ],
    "correct": 0,
    "type": "三択"
  }
];

const v16Cases = [
  {
    "id": "case-v16-1",
    "group": "SQL記述",
    "title": "未受注も含む顧客売上額",
    "context": "PDFの受注モデルを使う。得意先1の受注10・11の合計は700円、2の受注12は200円、3は未受注。",
    "prompt": "全得意先の売上額を求め、未受注を0円、金額降順・同額はID昇順にするSQLを書け。",
    "answer": "SELECT c.customer_id, COALESCE(SUM(d.quantity*d.unit_price),0) AS amount FROM commute_customer c LEFT JOIN commute_orders o ON o.customer_id=c.customer_id LEFT JOIN commute_order_detail d ON d.order_id=o.order_id GROUP BY c.customer_id ORDER BY amount DESC,c.customer_id; 結果は1:700、2:200、3:0。",
    "rubric": "5点：両段の左結合、正しい結合キー、数量×単価の集計、NULLの0補完、指定した並び順。",
    "alternative": "明細を受注または顧客粒度に事前集計し、全顧客から左結合する方法も可。"
  },
  {
    "id": "case-v16-2",
    "group": "SQL記述",
    "title": "同率最大をすべて返す",
    "context": "scoreに(id,category,points)がある。AにID1・2が90点、ID3が70点。BにID4が80点。全カテゴリでpointsは非NULL。",
    "prompt": "各カテゴリの最高得点者を同率も含めて出力せよ。ROW_NUMBERを使った場合との件数の違いも示せ。",
    "answer": "SELECT a.id,a.category,a.points FROM score a WHERE a.points=(SELECT MAX(b.points) FROM score b WHERE b.category=a.category); 1,2,4が返る。ROW_NUMBERで各カテゴリから1件だとAの同率が1件落ちる。",
    "rubric": "4点：カテゴリとの相関、MAXとの比較、1・2・4、同率の扱い。",
    "alternative": "RANK() OVER(PARTITION BY category ORDER BY points DESC)で順位1を残す。順位のORDER BYにidを加えない。"
  },
  {
    "id": "case-v16-3",
    "group": "SQL記述",
    "title": "直近3受注の移動平均と次の金額",
    "context": "ORDER BY ordered_on,idで時系列が一意に決まる。tにはcustomer_id、ordered_on、id、amountがあり、同一顧客の金額は10、20、60、30。",
    "prompt": "顧客ごとに現在行までの直近3受注の平均と、次の受注金額を出せ。冒頭2行の平均と最終行の次金額を説明せよ。",
    "answer": "SELECT id, AVG(amount) OVER (PARTITION BY customer_id ORDER BY ordered_on,id ROWS BETWEEN 2 PRECEDING AND CURRENT ROW) AS avg3, LEAD(amount) OVER (PARTITION BY customer_id ORDER BY ordered_on,id) AS next_amount FROM t; 冒頭は10と15、最終行の次金額はNULL。",
    "rubric": "5点：顧客分割、決定的な順序、3行分の指定、LEAD、端点の値。",
    "alternative": "同一の順序指定をWINDOW句で共通化できる。"
  },
  {
    "id": "case-v16-4",
    "group": "SQL事例",
    "title": "新旧商品コードの移行照合",
    "context": "移行元にコードAが2行、Bが1行。移行先にAが1行、Cが1行。",
    "prompt": "元側の欠損と先側の過剰を、同じコードの件数差を含めて示せ。通常のEXCEPTとの違いも述べよ。",
    "answer": "元から先へのEXCEPT ALLはA・B。逆方向はC。通常のEXCEPTでは両方に存在するAの件数差を検出できない。",
    "rubric": "4点：双方向で比較、AとBの欠損、Cの過剰、通常EXCEPTの欠点。",
    "alternative": "コード別COUNTを両側で取り、NULL補完した件数の差を比較する。"
  },
  {
    "id": "case-v16-5",
    "group": "設計",
    "title": "端末再送と会計の一意性",
    "context": "オフライン会計を復旧後に送信する。伝票番号は営業日・店舗・端末ごとに採番し、会計完了の応答を失う場合がある。",
    "prompt": "業務上の一意キー、再送判定、内容が違う再送への扱いを設計せよ。",
    "answer": "営業日・店舗ID・端末ID・伝票番号に一意制約を置く。元要求と同じ再送は確定した伝票IDを返す。同一キーで明細や金額が違う要求は競合として拒否し調査対象にする。",
    "rubric": "4点：採番範囲を含むキー、一意制約、同内容の再送成功、異内容の拒否。",
    "alternative": "不変の要求IDを全社一意にし、業務上の伝票番号にも別途一意制約を設ける。"
  },
  {
    "id": "case-v16-6",
    "group": "設計",
    "title": "会員状態の過去と現在",
    "context": "会員のランクは発効日から変わる。月次集計では当時のランクを表示し、画面上は現在ランクを表示する。同一会員のランク期間は重複できない。",
    "prompt": "必要な関係と有効期間の境界、過去の売上への紐付けを説明せよ。",
    "answer": "会員とランク履歴を分離し、会員IDと開始日などで版を識別する。開始を含み終了を含まない区間に売上時点を照合するか、確定時に履歴版IDを保持する。重複は排他制約などで防ぐ。",
    "rubric": "5点：会員と履歴の分離、版識別子、半開区間、売上時点の参照、重複防止。",
    "alternative": "取引時点のランクコードを明細に保存し、現在ランクを履歴から取得する設計も可。当時の名称も必要なら版を保持する。"
  },
  {
    "id": "case-v16-7",
    "group": "性能",
    "title": "索引が適しても遅い店舗を調べる",
    "context": "同じ索引で小規模店の月次一覧は速いが、大規模店は極端に遅い。準備文で店舗IDをパラメータにしている。",
    "prompt": "実行計画と測定値から原因を切り分け、安易に索引を増やさず対策を提案せよ。",
    "answer": "大小店舗の実測行数、推定行数、バッファ、整列量と汎用・カスタム計画を比較する。古い統計や入力分布、LIMITや返却量を確認し、絞込みや集計粒度または計画の使い分けを検討する。",
    "rubric": "4点：代表パラメータ別比較、推定と実測、I/Oまたはソート、条件を踏まえた対策と再測定。",
    "alternative": "大規模店の返却件数が問題なら期間短縮、キーセットページング、事前集計も可。"
  },
  {
    "id": "case-v16-8",
    "group": "運用",
    "title": "順序が逆転する差分ファイル",
    "context": "日次取込で同じ商品について版5、次に版4のファイルが到着する。送信元でファイル再送がある。",
    "prompt": "版4で上書きしない方法と、途中失敗後に処理位置を誤って進めない方法を述べよ。",
    "answer": "業務キー単位で現在版を保存し、受信版が新しい場合だけ更新する。適用済みIDや処理位置は更新確定と同じトランザクションで進める。異内容の同版は例外にする。",
    "rubric": "4点：対象キー、バージョン比較、同版・旧版の扱い、処理位置の確定順。",
    "alternative": "チェックポイントの先行を避け、再読込みを許容して適用表側を冪等にしてもよい。"
  },
  {
    "id": "case-v16-9",
    "group": "障害回復",
    "title": "誤削除後のPITRと取引照合",
    "context": "14:05に削除処理が開始され14:07にコミット。別の正常売上は14:06に確定した。復元用の連続WALとベースバックアップを確保済み。",
    "prompt": "誤削除を除外し、正常売上を可能な限り残す復旧境界と、復旧後の確認を説明せよ。",
    "answer": "誤削除のコミット直前を目標にし、トランザクションIDまたは利用可能な時刻・LSNで境界を定める。独立した復元先で誤削除対象が残り、14:06確定売上を含むことを確認する。後続の正常取引は照合して必要な再連携を行う。",
    "rubric": "5点：開始とコミットの区別、削除確定の除外、正常確定売上の保持、別環境復旧、業務照合。",
    "alternative": "削除コミット位置を一意に特定できるなら、その直前で停止するよう設定する。"
  },
  {
    "id": "case-v16-10",
    "group": "SQL事例",
    "title": "商品在庫の条件付き減算",
    "context": "PDFの在庫モデル。商品1・倉庫1に10個ある。独立した二取引が同時に各6個を求める。",
    "prompt": "現在値を読み直す処理だけに頼らず、過剰な販売を防ぐSQLと、更新件数の扱いを述べよ。",
    "answer": "UPDATE commute_stock SET quantity=quantity-6 WHERE product_id=1 AND warehouse_id=1 AND quantity>=6; 先に成功した取引が確定すれば、後の取引は不足条件で更新せず、確定後の残数は4。1件なら引当成功、0件なら不足または対象なしとして処理する。",
    "rubric": "4点：対象キー、数量条件、単一文での減算、0件・1件の区別。DBが直列化失敗を返した場合も成功扱いにしない。",
    "alternative": "同一トランザクションで対象行をFOR UPDATEして再確認する方式も可。PostgreSQL用スクリプトではstock表を使う。"
  }
];

const commuteExamples = [
  [
    "PDFの受注モデルを準備",
    "SAVEPOINT commute_setup;\nCREATE TEMP TABLE IF NOT EXISTS commute_customer (\n  customer_id INTEGER PRIMARY KEY, customer_name TEXT NOT NULL\n);\nCREATE TEMP TABLE IF NOT EXISTS commute_product (\n  product_id INTEGER PRIMARY KEY, product_name TEXT NOT NULL, price INTEGER NOT NULL\n);\nCREATE TEMP TABLE IF NOT EXISTS commute_orders (\n  order_id INTEGER PRIMARY KEY,\n  customer_id INTEGER NOT NULL REFERENCES commute_customer(customer_id),\n  ordered_on TEXT NOT NULL\n);\nCREATE TEMP TABLE IF NOT EXISTS commute_order_detail (\n  order_id INTEGER NOT NULL REFERENCES commute_orders(order_id),\n  line_no INTEGER NOT NULL,\n  product_id INTEGER NOT NULL REFERENCES commute_product(product_id),\n  quantity INTEGER NOT NULL CHECK(quantity > 0),\n  unit_price INTEGER NOT NULL CHECK(unit_price >= 0),\n  PRIMARY KEY(order_id,line_no)\n);\nCREATE TEMP TABLE IF NOT EXISTS commute_stock (\n  product_id INTEGER NOT NULL REFERENCES commute_product(product_id),\n  warehouse_id INTEGER NOT NULL,\n  quantity INTEGER NOT NULL CHECK(quantity >= 0),\n  PRIMARY KEY(product_id,warehouse_id)\n);\nINSERT OR IGNORE INTO commute_customer VALUES (1,'得意先1'),(2,'得意先2'),(3,'得意先3');\nINSERT OR IGNORE INTO commute_product VALUES (1,'A',100),(2,'B',200),(3,'C',200),(4,'D',300);\nINSERT OR IGNORE INTO commute_orders VALUES (10,1,'2026-12-01'),(11,1,'2026-12-02'),(12,2,'2026-12-04');\nINSERT OR IGNORE INTO commute_order_detail VALUES (10,1,1,2,100),(10,2,2,1,200),(11,1,1,3,100),(12,1,3,1,200);\nINSERT OR IGNORE INTO commute_stock VALUES (1,1,10);\nRELEASE commute_setup;\nSELECT order_id, customer_id, ordered_on FROM commute_orders ORDER BY order_id;"
  ],
  [
    "PDFの受注モデル：未受注顧客を含む売上",
    "SELECT c.customer_id, COALESCE(SUM(d.quantity*d.unit_price),0) AS amount FROM commute_customer c LEFT JOIN commute_orders o ON o.customer_id=c.customer_id LEFT JOIN commute_order_detail d ON d.order_id=o.order_id GROUP BY c.customer_id ORDER BY amount DESC,c.customer_id;"
  ],
  [
    "PDFの受注モデル：受注ごとの移動平均",
    "WITH totals AS (\n  SELECT o.order_id, o.customer_id, o.ordered_on,\n         SUM(d.quantity*d.unit_price) AS amount\n  FROM commute_orders o JOIN commute_order_detail d ON d.order_id=o.order_id\n  GROUP BY o.order_id,o.customer_id,o.ordered_on\n)\nSELECT order_id, customer_id, amount,\n       LEAD(amount) OVER (PARTITION BY customer_id ORDER BY ordered_on,order_id) AS next_amount,\n       AVG(amount) OVER (PARTITION BY customer_id ORDER BY ordered_on,order_id\n         ROWS BETWEEN 2 PRECEDING AND CURRENT ROW) AS moving_avg\nFROM totals ORDER BY customer_id,ordered_on,order_id;"
  ],
  [
    "PDFの受注モデル：文字列関数（SQLite）",
    "SELECT UPPER('ab') AS upper_text, LOWER('XY') AS lower_text,\n       instr('ABCDE','BC') AS position_found, instr('ABCDE','Z') AS position_missing,\n       substr('ABCDE',2,3) AS part, length('東京') AS letters, trim(' A ') AS trimmed;"
  ]
];
