/* =====================================================================
 *  firebase-config.js  —  backrooms.html と同じフォルダに置いてください
 * =====================================================================
 *  ▼ 下の値はスクショから読み取ったものです。apiKey は1文字違うと動かないので、
 *    Firebaseコンソール「プロジェクトの設定 → マイアプリ」の値をコピペして上書きしてください。
 *  ▼ databaseURL は Realtime Database を作成すると表示される URL に差し替えます
 *    （米国以外のリージョンだと https://bakkuru-muzu1-default-rtdb.<リージョン>.firebasedatabase.app になります）。
 * ===================================================================== */
window.FIREBASE_CONFIG = {
  apiKey: "AIzaSyCi-aNRDjDKIkvhkFxbVE3nc7H7-NViO90",
  authDomain: "bakkuru-muzu1.firebaseapp.com",
  databaseURL: "https://bakkuru-muzu1-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "bakkuru-muzu1",
  storageBucket: "bakkuru-muzu1.firebasestorage.app",
  messagingSenderId: "604246321848",
  appId: "1:604246321848:web:c7498ffcc4cedad716e24d"
};

/* =====================================================================
 *  Firebase 側の設定手順
 * =====================================================================
 *  1) Authentication → 始める → Sign-in method → 「匿名」を有効にして保存
 *  2) Realtime Database → データベースを作成 → ロケーション選択 → 「ロックモード」で開始
 *     → 表示された URL を上の databaseURL に貼る
 *  3) Realtime Database →「ルール」タブ → 下の JSON をそのまま貼り付けて「公開」
 *  4) 遊び方: backrooms.html と firebase-config.js をサーバー経由で開く
 *       - Firebase Hosting: npm i -g firebase-tools → firebase login → firebase init hosting
 *         （公開ディレクトリに2ファイルを置き、backrooms.html を index.html にリネーム）→ firebase deploy
 *       - ローカル確認: そのフォルダで  python3 -m http.server 8000  → http://localhost:8000/backrooms.html
 *  5) 友達は同じURLを開く → 「オンライン」→ 公開ルームに参加、または招待コードで非公開ルームに参加
 *
 *  データ構造
 *    lobby/<ID>            公開ルームの一覧（誰でも読める）
 *    rooms/<ID>            ルーム本体（name,pub,host,seed,t）。非公開は一覧に出ず、ID(招待コード)を知る人だけ参加可
 *    players/<ID>/<uid>    各プレイヤー（n:名前, s:スキン, x,z:位置, y:向き, h:隠れ中）
 *    ホストが切断するとルームは消え、各プレイヤーのデータは切断時に自動削除されます。
 *
 *  ▼ Realtime Database ルール（下の { から } までをそのままコピペ可）
{
  "rules": {
    ".read": false,
    ".write": false,
    "lobby": {
      ".read": "auth != null",
      "$rid": {
        ".validate": "newData.hasChildren(['name','host','seed','t']) && $rid.matches(/^[A-Z0-9]{5}$/)",
        ".write": "auth != null && (!data.exists() || data.child('host').val() === auth.uid) && (!newData.exists() || newData.child('host').val() === auth.uid)",
        "name": { ".validate": "newData.isString() && newData.val().length <= 16" }
      }
    },
    "rooms": {
      "$rid": {
        ".read": "auth != null",
        ".validate": "newData.hasChildren(['name','host','seed','t']) && $rid.matches(/^[A-Z0-9]{5}$/)",
        ".write": "auth != null && (!data.exists() || data.child('host').val() === auth.uid) && (!newData.exists() || newData.child('host').val() === auth.uid)",
        "name": { ".validate": "newData.isString() && newData.val().length <= 16" }
      }
    },
    "players": {
      "$rid": {
        ".read": "auth != null",
        "$uid": {
          ".write": "auth != null && auth.uid === $uid",
          ".validate": "newData.hasChildren(['n','x','z'])",
          "n": { ".validate": "newData.isString() && newData.val().length <= 16" },
          "s": { ".validate": "newData.isString() && newData.val().length <= 120" },
          "x": { ".validate": "newData.isNumber()" },
          "z": { ".validate": "newData.isNumber()" },
          "y": { ".validate": "newData.isNumber()" },
          "h": { ".validate": "newData.isNumber()" }
        }
      }
    }
  }
}
 * ===================================================================== */
