# 斬草人

第一人稱體感砍稻草人。用 https 開啟 `index.html`。揮了就砍，往哪揮就往哪砍。首頁可選練習模式：稻草人不攻擊，計分和傷害不變，紀錄分開存。

- `game.js`：規則、鍵盤與觸控。難度與時間都在最上方的 `TUNE`
- `scene.js`：場景、稻草人、水果、斬痕、特效
- `stick.js`：揮刀判定。兩隻前臂延伸的交會處當刀，雙手握棍或單手都可以
- `motion-play.js`：鏡頭、構圖、校正、舉刀開始、離開暫停。辨識一律在 `motion-worker.js`
- `motion.js`、`motion-worker.js`：取自 khcheng77/dh-skate-tw（commit 9b53de2），沒有修改
- `lib/`：Three.js 0.188.0（MIT）、`@mediapipe/tasks-vision` 1.5.0、Google 姿態模型（Apache-2.0）

鍵盤：方向鍵砍（隨便按都算）、空白鍵跳、S 蹲、A／D 閃、P 暫停。觸控：滑動砍，按鈕跳、蹲、閃。
